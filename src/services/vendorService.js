import vendors from '../mocks/vendors.json';

const resolve = (value) => Promise.resolve({ data: value });

export const vendorService = {
  listVendors: async () => resolve(vendors),
  getVendorById: async (id) => resolve(vendors.find((vendor) => vendor.id === id) || null),
};

export default vendorService;
