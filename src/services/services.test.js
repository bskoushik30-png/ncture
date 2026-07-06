import { procurementService } from './procurementService';
import { vendorService } from './vendorService';
import { riskService } from './riskService';
import { reportService } from './reportService';

describe('service layer', () => {
  it('returns procurement requests and creates a request payload', async () => {
    const listResponse = await procurementService.listRequests();
    expect(Array.isArray(listResponse.data)).toBe(true);

    const created = await procurementService.createRequest({ title: 'Laptop refresh', requester: 'Aditi Sharma' });
    expect(created.data.id).toMatch(/^PR-/);
    expect(created.data.auditLog[0].event).toBe('Created');
  });

  it('returns vendor data by id', async () => {
    const vendorList = await vendorService.listVendors();
    const vendorId = vendorList.data[0].id;
    const vendor = await vendorService.getVendorById(vendorId);

    expect(vendor.data.id).toBe(vendorId);
  });

  it('returns risk and report datasets', async () => {
    const dashboard = await riskService.getDashboard();
    const reports = await reportService.listReports();

    expect(dashboard.data).toBeDefined();
    expect(Array.isArray(reports.data)).toBe(true);
  });
});
