import { GalleryController } from './memories.gallery';
import { store, mediaFile } from './memories.storage';

jest.mock('./memories.storage', () => ({DriveFull: class extends Error {}, store: jest.fn(), mediaFile: jest.fn()}));
const token = 'Album ' + 'x'.repeat(43);
function setup(storage = 'drive', names = 'optional') {
  const db = {
    $queryRaw: jest.fn().mockResolvedValue([{storage, active:true, settings:{names,wishes:true,privacy:'private'}}]),
    $executeRaw: jest.fn().mockResolvedValue(1),
    $transaction: jest.fn().mockImplementation(fn => fn(db)),
  };
  return {db, api:new GalleryController(db as never)};
}
beforeEach(() => {
  jest.resetAllMocks();
  jest.mocked(store).mockResolvedValue('drive-id');
  jest.mocked(mediaFile).mockResolvedValue(undefined);
});
it('archives a private Sinhala wish without disclosing the anonymous author', async () => {
  const {api,db} = setup('drive','anonymous');
  await api.wish(token,{name:'Hidden',wish:'සුබ පැතුම්!'});
  const data = Buffer.from('Wedding wish\nFrom: Guest\n\nසුබ පැතුම්!\n');
  expect(store).toHaveBeenCalledWith(expect.anything(),'text/plain','txt',data,'Wedding wish');
  expect(db.$executeRaw.mock.calls[1].slice(-6)).toEqual(['drive-id','text/plain',data.length,'','සුබ පැතුම්!','pending']);
});
it('keeps R2 wishes inline', async () => {
  const {api} = setup('r2');
  await api.wish(token,{wish:'Cheers!'});
  expect(store).not.toHaveBeenCalled();
});
it('releases the reservation when Drive fails', async () => {
  const {api,db} = setup();
  jest.mocked(store).mockRejectedValueOnce(new Error());
  await expect(api.wish(token,{wish:'Cheers!'})).rejects.toThrow('Upload failed');
  expect(db.$transaction).not.toHaveBeenCalled();
  expect(db.$executeRaw).toHaveBeenCalledTimes(2);
});
it('cleans up the copy after a failed insert', async () => {
  const {api,db} = setup();
  db.$transaction.mockRejectedValueOnce(new Error());
  await expect(api.wish(token,{wish:'Best wishes',name:'Sam'})).rejects.toThrow('Upload failed');
  expect(mediaFile).toHaveBeenCalledWith(expect.anything(),'drive-id',expect.any(Number),true);
});
