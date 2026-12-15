
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

const TenantContext = createContext(null);

export const TenantProvider = ({ children }) => {
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load tenant information from the backend
  useEffect(() => {
    const loadTenant = async () => {
      try {
        const hostname = window.location.hostname;
        const parts = hostname.split('.');

        const tenantSlug = hostname.endsWith('.localhost')
          ? parts[0]
          : parts.length > 2
            ? parts[0]
            : null;

        if (!tenantSlug || tenantSlug === 'www') {
          throw new Error(
            'Please access TenantOS through a tenant subdomain.'
          );
        }

        const response = await fetch('/api/tenant/current');
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || 'Unable to load tenant.'
          );
        }

        setTenant(data.tenant);
      } catch (err) {
        setError(err.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    };

    loadTenant();
  }, []);

  // Apply tenant-specific branding
  useEffect(() => {
    if (!tenant?.branding) return;

    document.documentElement.style.setProperty(
      '--tenant-primary',
      tenant.branding.primaryColor || '#264741'
    );

    document.documentElement.style.setProperty(
      '--tenant-secondary',
      tenant.branding.secondaryColor || '#efeee5'
    );
  }, [tenant]);

  return (
    <TenantContext.Provider
      value={{
        tenant,
        loading,
        error,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
};

// Access tenant information from any component
// eslint-disable-next-line react-refresh/only-export-components
export const useTenant = () => {
  return useContext(TenantContext);
};
