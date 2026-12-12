import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';

export const USER_ROLES = [
  'Super Admin',
  'Admin',
  'Manager',
  'Editor',
  'Customer',
];

export const USER_STATUSES = ['Active', 'Inactive', 'Suspended'];

const userSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(80, 'Full name must be 80 characters or fewer'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(7, 'Phone number must be at least 7 characters')
    .regex(/^[+\d\s().-]+$/, 'Phone number contains invalid characters'),
  role: z.enum(['Super Admin', 'Admin', 'Manager', 'Editor', 'Customer']),
  status: z.enum(['Active', 'Inactive', 'Suspended']),
  location: z.string().trim().max(80, 'Location is too long').optional(),
});

export function UserForm({
  initialData = null,
  onSubmit,
  onCancel,
  submitting = false,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: {
      fullName: initialData?.fullName || '',
      email: initialData?.email || '',
      phone: initialData?.phone || '',
      role: initialData?.role || 'Customer',
      status: initialData?.status || 'Active',
      location: initialData?.location || 'San Francisco, CA',
    },
  });

  useEffect(() => {
    reset({
      fullName: initialData?.fullName || '',
      email: initialData?.email || '',
      phone: initialData?.phone || '',
      role: initialData?.role || 'Customer',
      status: initialData?.status || 'Active',
      location: initialData?.location || 'San Francisco, CA',
    });
  }, [initialData, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input
        label="Full Name"
        placeholder="e.g. Jordan Vance"
        error={errors.fullName?.message}
        {...register('fullName')}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Email Address"
          type="email"
          placeholder="jordan@company.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Phone Number"
          placeholder="+1 (415) 555-0192"
          error={errors.phone?.message}
          {...register('phone')}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Role"
          options={USER_ROLES}
          error={errors.role?.message}
          {...register('role')}
        />
        <Select
          label="Status"
          options={USER_STATUSES}
          error={errors.status?.message}
          {...register('status')}
        />
      </div>

      <Input
        label="Location"
        placeholder="San Francisco, CA"
        error={errors.location?.message}
        {...register('location')}
      />

      <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
        <Button variant="outline" size="sm" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="sm" loading={submitting}>
          {initialData ? 'Save Changes' : 'Create User'}
        </Button>
      </div>
    </form>
  );
}
