export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone) => {
  const phoneRegex = /^[\+]?[1-9]\d{1,14}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

export const validatePositiveNumber = (value) => {
  return value > 0 && !isNaN(value) && isFinite(value);
};

export const validateDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return true;
  return new Date(endDate) > new Date(startDate);
};

export const validateRequired = (value) => {
  if (value === undefined || value === null) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
};

export const validateApartmentForm = (values) => {
  const errors = {};

  if (!validateRequired(values.name)) {
    errors.name = 'Name is required';
  }

  if (!validateRequired(values.address)) {
    errors.address = 'Address is required';
  }

  if (!validateRequired(values.city)) {
    errors.city = 'City is required';
  }

  if (!validatePositiveNumber(values.sqm)) {
    errors.sqm = 'Square meters must be a positive number';
  }

  if (!validatePositiveNumber(values.rooms)) {
    errors.rooms = 'Number of rooms must be a positive number';
  }

  if (!validatePositiveNumber(values.price)) {
    errors.price = 'Price must be a positive number';
  }

  return errors;
};

export const validateTenantForm = (values) => {
  const errors = {};

  if (!validateRequired(values.firstName)) {
    errors.firstName = 'First name is required';
  }

  if (!validateRequired(values.lastName)) {
    errors.lastName = 'Last name is required';
  }

  if (!validateEmail(values.email)) {
    errors.email = 'Invalid email format';
  }

  if (!validatePhone(values.phone)) {
    errors.phone = 'Invalid phone number';
  }

  if (!validateRequired(values.leaseStartDate)) {
    errors.leaseStartDate = 'Lease start date is required';
  }

  if (!validateRequired(values.leaseEndDate)) {
    errors.leaseEndDate = 'Lease end date is required';
  }

  if (!validateDateRange(values.leaseStartDate, values.leaseEndDate)) {
    errors.leaseEndDate = 'Lease end date must be after start date';
  }

  return errors;
};