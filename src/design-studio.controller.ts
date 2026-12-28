import {
  Body,
  CanActivate,
  ConflictException,
  Controller,
  ExecutionContext,
  Get,
  Header,
  Injectable,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ValidateBy,
  IsArray,
  IsDefined,
  IsIn,
  IsOptional,
  IsInt,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class DesignAccess implements CanActivate {
  constructor(private readonly db: PrismaService) {}
  async canActivate(ctx: ExecutionContext) {
    const user = ctx.switchToHttp().getRequest().user;
    const role = user?.role?.name;
    if (role === 'CUSTOMER' && user.studio === 'design' && user.grantVersion) {
      const grant = await this.db.studioGrant.findUnique({where:{userId:user.id}});
      return !!grant?.design && grant.version === user.grantVersion;
    }
    return (
      role === 'SUPER_ADMIN' ||
      (['ADMIN','INVITATION_STAFF'].includes(role) && !!user.id &&
        !!(await this.db.designStudioMember.findUnique({where:{userId:user.id}})))
    );
  }
}
const templates = ['Classic', 'Round', 'Square', 'Banquet'];
class SeatingTable {
  @IsOptional() @IsIn(templates) shape?: string;
  @IsString() @MaxLength(24) label!: string;
  @IsInt() @Min(1) @Max(20) capacity!: number;
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  names!: string[];
}
class HeaderSettings {
  @IsInt() @Min(50) @Max(150) heading!: number;
  @IsInt() @Min(50) @Max(150) names!: number;
  @IsInt() @Min(50) @Max(150) details!: number;
  @IsInt() @Min(50) @Max(200) spacing!: number;
}
class CrosswordEntry {
  @IsString() @MaxLength(80) clue!: string;
  @IsString() @MaxLength(30) answer!: string;
}
class Crossword {
  @IsInt() @Min(0) @Max(9999) variant!: number;
  @IsIn(['A4','A3']) paper!: string;
  @IsArray() @ArrayMinSize(3) @ArrayMaxSize(12)
  @IsObject({each:true}) @ValidateNested({each:true}) @Type(()=>CrosswordEntry)
  entries!: CrosswordEntry[];
}
class Draft {
  @IsOptional() @IsObject() @ValidateNested() @Type(()=>Crossword)
  crossword?: Crossword;
  @IsOptional() @IsIn(['peacock','balloon','wave']) artwork?: string;
  @IsOptional() @IsInt() @Min(50) @Max(150) nameSize?: number;
  @IsOptional() @IsObject() @ValidateNested() @Type(() => HeaderSettings)
  header?: HeaderSettings;
  @IsOptional() @IsIn(templates) template?: string;
  @IsString() @MaxLength(80) couple!: string;
  @IsString() @MaxLength(80) venue!: string;
  @IsString() @MaxLength(10) date!: string;
  @IsString() @MaxLength(40) contact!: string;
  @IsIn(['Ivory', 'Rose', 'Sage']) theme!: string;
  @IsIn(['Auto', '3x2', '4x3', '5x3', '5x4', '6x4']) size!: string;
  @IsIn(['Draft', 'Proof sent', 'Approved', 'Printed', 'Delivered'])
  status!: string;
  @IsArray()
  @ValidateBy({
    name: 'tablesForDesign',
    validator: {
      validate: (tables, args) => {
        const {artwork,crossword}=args?.object as Draft;
        return Array.isArray(tables) && !(artwork && crossword) &&
          (artwork || crossword ? tables.length === 0 : tables.length > 0);
      },
    },
  })
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => SeatingTable)
  tables!: SeatingTable[];
}
class Save {
  @IsDefined() @IsObject() @ValidateNested() @Type(() => Draft) draft!: Draft;
  @IsInt() @Min(0) revision!: number;
}
@Controller('design-studio')
@UseGuards(JwtAuthGuard, DesignAccess)
export class DesignStudioController {
  constructor(private readonly db: PrismaService) {}
  @Get('session')
  @Header('Cache-Control', 'private, no-store')
  session(@Request() req: any) {
    return { name: req.user.firstName };
  }
  @Get('projects')
  @Header('Cache-Control', 'private, no-store')
  list() {
    return this.db
      .$queryRaw`SELECT id, "updatedAt", (draft->>'crossword' IS NOT NULL) AS "isCrossword", draft->>'artwork' AS artwork, draft->>'couple' AS couple, draft->>'date' AS date, draft->>'venue' AS venue, draft->>'theme' AS theme, draft->>'status' AS status, jsonb_array_length(draft->'tables') AS count FROM "DesignProject" ORDER BY "updatedAt" DESC`;
  }
  @Get('projects/:id')
  @Header('Cache-Control', 'private, no-store')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.db.designProject.findUniqueOrThrow({ where: { id } });
  }
  @Post('projects')
  create(@Body() body: Save, @Request() req: any) {
    return this.db.designProject.create({
      data: {
        draft: JSON.parse(JSON.stringify(body.draft)),
        createdBy: req.user.id,
        updatedBy: req.user.id,
      },
      select: { id: true, revision: true },
    });
  }
  @Patch('projects/:id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: Save,
    @Request() req: any,
  ) {
    const { count } = await this.db.designProject.updateMany({
      where: { id, revision: body.revision },
      data: {
        draft: JSON.parse(JSON.stringify(body.draft)),
        updatedBy: req.user.id,
        revision: { increment: 1 },
      },
    });
    if (!count)
      throw new ConflictException(
        'Another designer saved changes. Save a copy or reopen the project.',
      );
    return { id, revision: body.revision + 1 };
  }
}
