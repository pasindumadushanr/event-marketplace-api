import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import {
  descendantIds,
  isCategoryActive,
} from '../business-categories/category-tree';
import {
  legacyCategoryTargets,
  serviceCategoryAliases,
  taxonomyRows,
} from '../business-categories/category-taxonomy';
import { readCategories } from '../business-categories/category-reader';
import { vendorCatalogueKeywordIds } from '../business-categories/vendor-catalogue-keywords';
import { withReviewEvidence } from '../reviews/review-evidence';
import { coordinates, distanceKm } from './geo';
import { businessWhatsapp } from '../vendor-business/public-contact';
import { normalizeVendorCardCover, vendorUnavailableDates } from '../vendor-business/profile-settings';
import {
  categoryMembershipWhere,
  businessCategoryIds,
  displayedBusinessCategories,
} from '../business-categories/business-category-selection';

@Injectable()
export class DiscoveryService {
  constructor(private prisma: PrismaService) {}

  async getStatistics() {
    // Return aggregate counts only, never account or business records.
    const [registeredVendors, customerAccounts, publishedVendors, categories] =
      await Promise.all([
        this.prisma.user.count({
          where: { status: 'ACTIVE', role: { name: 'VENDOR' } },
        }),
        this.prisma.user.count({
          where: { status: 'ACTIVE', role: { name: 'CUSTOMER' } },
        }),
        this.prisma.business.count({
          where: {
            status: 'ACTIVE',
            vendorStatus: 'APPROVED',
            vendor: { status: 'ACTIVE' },
          },
        }),
        readCategories(this.prisma),
      ]);
    return {
      registeredVendors,
      customerAccounts,
      publishedVendors,
      serviceCategories: categories.rows.filter((node) =>
        isCategoryActive(categories.rows, node.id),
      ).length,
    };
  }

  async getSitemap() {
    const businesses = await this.prisma.business.findMany({
      where: { status: 'ACTIVE', vendorStatus: 'APPROVED' },
      select: { id: true, updatedAt: true, profileSettings: true },
      orderBy: { id: 'asc' },
    });
    return businesses.map((business) => ({
      slug: (business.profileSettings as any)?.seo?.slug || business.id,
      updatedAt: business.updatedAt,
    }));
  }

  async search(query: any, nearby = false) {
    const origin = nearby ? coordinates(query) : null;
    if (nearby && !origin)
      throw new BadRequestException(
        'A valid latitude and longitude are required',
      );
    const {
      q,
      categoryId,
      categorySlug,
      city,
      minPrice,
      maxPrice,
      sortBy = nearby ? 'DISTANCE' : 'NEWEST',
      page = 1,
      limit = 12,
    } = query;

    if (q !== undefined && (typeof q !== 'string' || q.trim().length > 120))
      throw new BadRequestException('Use a keyword of up to 120 characters');
    const keyword = typeof q === 'string' ? q.trim() : '';

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);
    if (
      !Number.isInteger(Number(page)) ||
      Number(page) < 1 ||
      !Number.isInteger(take) ||
      take < 1 ||
      take > 100
    )
      throw new BadRequestException(
        'Use a positive page and a limit between 1 and 100',
      );
    if (
      ![minPrice, maxPrice].every(
        (value) =>
          value === undefined ||
          (Number.isFinite(Number(value)) && Number(value) >= 0),
      )
    )
      throw new BadRequestException('Prices must be non-negative numbers');
    if (
      ![
        'NEWEST',
        'PRICE_ASC',
        'PRICE_DESC',
        'RATING_DESC',
        ...(nearby ? ['DISTANCE'] : []),
      ].includes(sortBy)
    )
      throw new BadRequestException('Invalid sort order');
    const aggregateSort =
      nearby || ['PRICE_ASC', 'PRICE_DESC', 'RATING_DESC'].includes(sortBy);

    // Build the dynamic WHERE clause
    const where: Prisma.BusinessWhereInput = {
      status: 'ACTIVE', // Only show active businesses
      vendorStatus: 'APPROVED',
      // Temporarily disabling subscription check for MVP testing
      // vendor: {
      //   vendorSubscriptions: {
      //     some: {
      //       status: 'ACTIVE'
      //     }
      //   }
      // }
    };

    const catalog = keyword || categoryId || categorySlug
      ? await readCategories(this.prisma)
      : undefined;
    let categoryNodes = catalog?.rows;

    if (keyword) {
      const contains = { contains: keyword, mode: 'insensitive' as const };
      where.OR = [
        { name: contains },
        { description: contains },
        { packages: { some: { status: 'ACTIVE', name: contains } } },
      ];
      const nodes = categoryNodes ?? [];
      const mappedIds = vendorCatalogueKeywordIds(nodes, keyword);
      if (mappedIds.length) {
        // A curated alias is a category result, not unrestricted text search.
        where.OR = categoryMembershipWhere(mappedIds).OR;
      } else {
        const keywordLower = keyword.toLowerCase();
        const matchingIds = new Set(
          nodes
            .filter((node) => node.name.toLowerCase().includes(keywordLower) && isCategoryActive(nodes, node.id))
            .flatMap((node) => descendantIds(nodes, node.id)),
        );
        const activeMatches = nodes
          .filter((node) => matchingIds.has(node.id) && isCategoryActive(nodes, node.id))
          .map((node) => node.id);
        if (activeMatches.length) where.OR.push(categoryMembershipWhere(activeMatches));
      }
    }

    if ((categoryId || categorySlug) && catalog) {
      const { rows: nodes, hierarchyAvailable } = catalog;
      const requested = categoryId
        ? nodes.find((node) => node.id === String(categoryId))
        : nodes.find((node) => node.slug === String(categorySlug));
      const aliasSlug = requested?.slug || String(categorySlug);
      const target =
        requested?.status === 'ACTIVE'
          ? requested
          : nodes.find(
              (node) =>
                node.slug ===
                (serviceCategoryAliases[aliasSlug] ||
                  legacyCategoryTargets[aliasSlug]),
            );
      let ids = target ? descendantIds(nodes, target.id) : [];
      if (!target && !hierarchyAvailable && categorySlug && !categoryId) {
        const catalog = taxonomyRows();
        let row = catalog.find((item) => item.slug === String(categorySlug));
        while (row?.parentSlug)
          row = catalog.find((item) => item.slug === row!.parentSlug);
        if (row)
          ids = nodes
            .filter(
              (node) =>
                legacyCategoryTargets[node.slug] === row!.slug &&
                node.status === 'ACTIVE',
            )
            .map((node) => node.id);
      }
      const visible = nodes.filter((node) => isCategoryActive(nodes, node.id));
      where.AND = [
        categoryMembershipWhere(
          ids.filter((id) => visible.some((node) => node.id === id)),
        ),
      ];
    }

    const town = typeof city === 'string' ? city.trim() : '';
    const locationMatch = { equals: town, mode: 'insensitive' as const };
    const local: Prisma.BusinessWhereInput = {
      OR: [{ city: locationMatch }, { district: locationMatch }],
    };
    const islandWide: Prisma.BusinessWhereInput = {
      profileSettings: { path: ['servesIslandWide'], equals: true },
    };
    const locationWhere = (filter: Prisma.BusinessWhereInput): Prisma.BusinessWhereInput =>
      ({ AND: [where, filter] });
    const searchWhere = town
      ? locationWhere(nearby ? local : { OR: [local, islandWide] })
      : where;

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.packages = {
        some: {
          status: 'ACTIVE',
          price: {
            gte: minPrice !== undefined ? Number(minPrice) : undefined,
            lte: maxPrice !== undefined ? Number(maxPrice) : undefined,
          },
        },
      };
    }

    // Determine Sorting
    const orderBy: any = { createdAt: 'desc' }; // Default NEWEST

    // Note: Prisma does not easily allow sorting by the minimum value of a relation field in a single query
    // For MVP, if PRICE_ASC/DESC or RATING_DESC is requested, we will handle it after fetching if needed,
    // or we can just stick to basic sorting. We will fetch packages to compute the starting price anyway.

    const findBusinesses = (filter: Prisma.BusinessWhereInput, offset?: number, size?: number) =>
      this.prisma.business.findMany({
        where: filter,
        include: {
          category: { select: { name: true } },
          packages: {
            where: { status: 'ACTIVE' },
            select: { price: true },
            orderBy: { price: 'asc' },
          },
          reviews: {
            select: { rating: true },
          },
        },
        ...(offset !== undefined && size !== undefined ? { skip: offset, take: size } : {}),
        orderBy: [orderBy, { id: 'asc' }],
      });
    const countBusinesses = (filter: Prisma.BusinessWhereInput) =>
      this.prisma.business.count({ where: filter });
    const rankedLocation = Boolean(town && !nearby);
    const [businesses, databaseTotal] = await Promise.all([
      rankedLocation && !aggregateSort
        ? (async () => {
            const locals = locationWhere(local);
            const localCount = await countBusinesses(locals);
            const localTake = Math.min(take, Math.max(0, localCount - skip));
            const notEqual = { not: town, mode: 'insensitive' as const };
            const remote = locationWhere({
              AND: [
                islandWide,
                { OR: [{ city: null }, { city: notEqual }] },
                { OR: [{ district: null }, { district: notEqual }] },
              ],
            });
            const [localRows, remoteRows] = await Promise.all([
              localTake ? findBusinesses(locals, skip, localTake) : [],
              localTake < take
                ? findBusinesses(remote, Math.max(0, skip - localCount), take - localTake)
                : [],
            ]);
            return [...localRows, ...remoteRows];
          })()
        : findBusinesses(searchWhere, aggregateSort ? undefined : skip, aggregateSort ? undefined : take),
      countBusinesses(searchWhere),
    ]);

    if (
      !categoryNodes &&
      businesses.some((b) => businessCategoryIds(b).length > 1)
    ) {
      categoryNodes = (await readCategories(this.prisma)).rows;
    }
    // Each business is queried once, not joined per category: pagination and
    // totals remain distinct even when multiple selected categories match.
    const mappedBusinesses = businesses
      .map((b) => {
        const settings = b.profileSettings as Record<string, any> | null;
        const position = coordinates(settings?.location);
        const distance =
          origin && position ? distanceKm(origin, position) : null;
        // Calculate Starting Price
        const startingPriceObj =
          b.packages.length > 0 ? b.packages[0].price : 0;
        const startingPrice =
          typeof startingPriceObj === 'object' && startingPriceObj !== null
            ? Number(startingPriceObj.toString())
            : Number(startingPriceObj);

        // Calculate Average Rating
        const totalRatings = b.reviews.reduce(
          (acc, rev) => acc + rev.rating,
          0,
        );
        const avgRating =
          b.reviews.length > 0
            ? (totalRatings / b.reviews.length).toFixed(1)
            : 0;

        return {
          id: b.id,
          name: b.name,
          coverImage: b.coverImage,
          vendorCardCover: normalizeVendorCardCover(settings?.vendorCardCover),
          logo: b.logo,
          // Legacy flags have no recorded identity/registration evidence.
          isVerified: false,
          city: b.city,
          district: b.district,
          servesIslandWide: settings?.servesIslandWide === true,
          whatsapp: businessWhatsapp(b.profileSettings),
          category: b.category,
          categories: displayedBusinessCategories(b, categoryNodes || []),
          startingPrice,
          rating: Number(avgRating),
          reviewCount: b.reviews.length,
          createdAt: b.createdAt,
          ...(nearby ? { distanceKm: distance } : {}),
        };
      })
      .filter(
        (b) =>
          !nearby ||
          (b.distanceKm !== null &&
            b.distanceKm !== undefined &&
            b.distanceKm <= 50),
      );
    const total = nearby ? mappedBusinesses.length : databaseTotal;

    // Apply advanced sorting in JS (since it involves computed relation aggregates)
    if (sortBy === 'DISTANCE') {
      mappedBusinesses.sort(
        (a, b) =>
          a.distanceKm! - b.distanceKm! ||
          String(a.id).localeCompare(String(b.id)),
      );
    } else if (sortBy === 'PRICE_ASC') {
      mappedBusinesses.sort((a, b) => a.startingPrice - b.startingPrice);
    } else if (sortBy === 'PRICE_DESC') {
      mappedBusinesses.sort((a, b) => b.startingPrice - a.startingPrice);
    } else if (sortBy === 'RATING_DESC') {
      mappedBusinesses.sort((a, b) => b.rating - a.rating);
    }
    if (rankedLocation && aggregateSort) {
      const townKey = town.toLowerCase();
      const isLocal = (business: (typeof mappedBusinesses)[number]) =>
        [business.city, business.district].some((value) => value?.toLowerCase() === townKey);
      mappedBusinesses.sort((a, b) => Number(isLocal(b)) - Number(isLocal(a)));
    }

    return {
      data: aggregateSort
        ? mappedBusinesses.slice(skip, skip + take)
        : mappedBusinesses,
      meta: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
        ...(nearby ? { radiusKm: 50 } : {}),
      },
    };
  }

  async getVendorProfile(identifier: string) {
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        identifier,
      );

    let business: any = null;

    if (isUuid) {
      business = await (this.prisma as any).business.findFirst({
        where: {
          id: identifier,
          status: 'ACTIVE',
          vendorStatus: 'APPROVED',
        },
        include: {
          vendor: { select: { emailVerified: true } },
          category: { select: { name: true, id: true } },
          galleries: { orderBy: { sortOrder: 'asc' } },
          packages: { where: { status: 'ACTIVE' }, orderBy: { price: 'asc' } },
          reviews: {
            include: {
              customer: {
                select: { firstName: true, lastName: true, profileImage: true },
              },
            },
            orderBy: { createdAt: 'desc' },
          },
          bookings: {
            where: {
              status: { in: ['CONFIRMED', 'COMPLETED'] },
              date: { gte: new Date(new Date().toISOString().slice(0, 10)) },
            },
            select: { date: true },
          },
        },
      });
    } else {
      // Fallback for SEO Slug search
      business = await (this.prisma as any).business.findFirst({
        where: {
          status: 'ACTIVE',
          vendorStatus: 'APPROVED',
          profileSettings: { path: ['seo', 'slug'], equals: identifier },
        },
        include: {
          vendor: { select: { emailVerified: true } },
          category: { select: { name: true, id: true } },
          galleries: { orderBy: { sortOrder: 'asc' } },
          packages: { where: { status: 'ACTIVE' }, orderBy: { price: 'asc' } },
          reviews: {
            include: {
              customer: {
                select: { firstName: true, lastName: true, profileImage: true },
              },
            },
            orderBy: { createdAt: 'desc' },
          },
          bookings: {
            where: {
              status: { in: ['CONFIRMED', 'COMPLETED'] },
              date: { gte: new Date(new Date().toISOString().slice(0, 10)) },
            },
            select: { date: true },
          },
        },
      });
    }

    if (!business) return null;

    const totalRatings = business.reviews.reduce(
      (acc: any, rev: any) => acc + rev.rating,
      0,
    );
    const avgRating =
      business.reviews.length > 0
        ? (totalRatings / business.reviews.length).toFixed(1)
        : 0;
    const startingPriceObj =
      business.packages.length > 0 ? business.packages[0].price : 0;
    const startingPrice =
      typeof startingPriceObj === 'object' && startingPriceObj !== null
        ? Number(startingPriceObj.toString())
        : Number(startingPriceObj);

    const { bookings, vendor, verificationDocs, ...publicBusiness } = business;
    const capacity = Number(business.profileSettings?.maxBookingsPerDay) || 1;
    const counts = new Map<string, number>();
    for (const item of bookings || []) {
      const key = item.date.toISOString().slice(0, 10);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    const categoryIds = businessCategoryIds(business);
    const categoryNodes =
      categoryIds.length > 1 ? (await readCategories(this.prisma)).rows : [];
    return {
      ...publicBusiness,
      categoryIds,
      categories: displayedBusinessCategories(business, categoryNodes),
      isVerified: false,
      verification: {
        isBusinessVerified: false,
        isEmailVerified: vendor?.emailVerified === true,
        isPhoneVerified: false,
        isIdentityVerified: false,
        isRegistrationVerified: false,
      },
      reviews: await withReviewEvidence(
        this.prisma,
        business.id,
        business.reviews,
      ),
      unavailableDates: [
        ...new Set([
          ...vendorUnavailableDates(business.profileSettings),
          ...[...counts]
            .filter(([, count]) => count >= capacity)
            .map(([key]) => key),
        ]),
      ],
      rating: Number(avgRating),
      reviewCount: business.reviews.length,
      startingPrice,
    };
  }

  async getFeaturedPackages(limit = 4) {
    const packages = await (this.prisma as any).package.findMany({
      where: {
        status: 'ACTIVE',
        business: {
          status: 'ACTIVE',
          vendorStatus: 'APPROVED',
        },
      },
      include: {
        business: {
          select: {
            id: true,
            name: true,
            city: true,
            coverImage: true,
            logo: true,
            profileSettings: true,
            category: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: Number(limit) || 4,
    });

    return packages.map((pkg: any) => ({
      ...pkg,
      price:
        typeof pkg.price === 'object' && pkg.price !== null
          ? Number(pkg.price.toString())
          : Number(pkg.price),
    }));
  }
}
