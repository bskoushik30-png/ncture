import * as yup from 'yup';

export const procurementRequestSchema = yup.object({
  title: yup.string().required('Request title is required'),
  requester: yup.string().required('Requester is required'),
  department: yup.string().required('Department is required'),
  vendor: yup.string().required('Vendor is required'),
  amount: yup.number().typeError('Enter a valid amount').positive('Amount must be positive').required('Amount is required'),
  priority: yup.string().oneOf(['Low', 'Medium', 'High', 'Critical']).required('Priority is required'),
});

export const vendorProfileSchema = yup.object({
  name: yup.string().required('Vendor name is required'),
  category: yup.string().required('Category is required'),
  contactEmail: yup.string().email('Enter a valid email address').required('Contact email is required'),
  riskTier: yup.string().oneOf(['Low', 'Medium', 'High']).required('Risk tier is required'),
});
