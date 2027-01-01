import { connect, driveFreeBytes, DriveFull, store } from './memories.storage';
import { GalleryController } from './memories.gallery';

const original = {...process.env};
const id = 'test-album';
const album = {id, storage:'drive', active:true, bytes: 4n * 1024n ** 3n, settings:{}};
beforeEach(() => {
  Object.assign(process.env, {MEM_GOOGLE_ID:'test', MEM_GOOGLE_SECRET:'test',
    MEM_API_ORIGIN:'https://example.invalid', MEM_TOKEN_KEY:'ab'.repeat(32)});
});
afterEach(() => {
  for (const key of ['MEM_GOOGLE_ID','MEM_GOOGLE_SECRET','MEM_API_ORIGIN','MEM_TOKEN_KEY']) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
  jest.restoreAllMocks();
});
async function setup(quota: object) {
  jest.spyOn(global, 'fetch').mockImplementation(async url => {
    if (String(url).includes('oauth2')) return Response.json({access_token:'test',refresh_token:'test'});
    if (String(url).includes('/about?')) return Response.json({storageQuota:quota});
    if (String(url).includes('/upload/')) return Response.json({error:{errors:[{reason:'storageQuotaExceeded'}]}},{status:403});
    return Response.json({id:'folder'});
  });
  return {...album,...await connect(id,'code','verifier')};
}
it('reports remaining account space to the manager only and serializes large albums', async () => {
  const a = await setup({limit:'15000000000',usage:'5000000000',usageInDrive:'100'});
  const api = new GalleryController({$queryRaw: async(sql:TemplateStringsArray)=>sql[0].includes('SUM(bytes)') ? [{bytes:4294967296n}] : [{...a, bytes:0}]} as never);
  const manager = await api.info('Manager '+'x'.repeat(43));
  expect(JSON.parse(JSON.stringify(manager))).toMatchObject({bytes:4294967296,driveFreeBytes:10000000000,limits:{mb:null,items:null}});
  const guest = await api.info('Album '+'x'.repeat(43));
  expect(guest).not.toHaveProperty('driveFreeBytes');
  expect(guest).not.toHaveProperty('credential');
});
it('handles over-quota accounts and Google refusal', async () => {
  const a = await setup({limit:'100',usage:'101'});
  expect(await driveFreeBytes(a)).toBe(0);
  await expect(store(a,'image/jpeg','jpg',Buffer.from('test'))).rejects.toThrow(DriveFull);
});
it('does not invent a limit when Google omits it', async () => {
  expect(await driveFreeBytes(await setup({usage:'0'}))).toBeNull();
});
it('keeps R2 package limits', async () => {
  const api = new GalleryController({$queryRaw: async()=>[{...album,storage:'r2'}]} as never);
  expect((await api.info('Album '+'x'.repeat(43))).limits).toMatchObject({mb:100,items:500});
});
