import { describe, it, expect, beforeEach } from 'vitest';
import {
  render,
  screen,
  waitFor,
  within,
  configure,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { createAppStore } from '../store';
import App from '../App';
import { clearAllNexusStorage } from '../utils/storage';

configure({ asyncUtilTimeout: 10000 });

function renderApp(initialRoute = '/') {
  const store = createAppStore();
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[initialRoute]}>
          <App />
        </MemoryRouter>
      </Provider>
    ),
  };
}

describe('Nexus Admin Dashboard Integration Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    clearAllNexusStorage();
    document.documentElement.classList.remove('dark');
  });

  it('renders Dashboard Overview with 6 KPI stat cards and analytics sections', async () => {
    renderApp('/');
    expect(
      await screen.findByRole('heading', { name: /Executive Overview/i })
    ).toBeInTheDocument();

    expect(screen.getByText('Total Revenue')).toBeInTheDocument();
    expect(screen.getByText('Total Orders')).toBeInTheDocument();
    expect(screen.getByText('Total Customers')).toBeInTheDocument();
    expect(screen.getByText('Total Products')).toBeInTheDocument();
    expect(screen.getByText('Conversion Rate')).toBeInTheDocument();
    expect(screen.getByText('Average Order Value')).toBeInTheDocument();
    expect(screen.getByText('Revenue Analytics')).toBeInTheDocument();
    expect(screen.getByText('Top Products')).toBeInTheDocument();
  });

  it('validates and creates a new user in User Management', async () => {
    const user = userEvent.setup();
    renderApp('/users');

    expect(
      await screen.findByRole('heading', { name: /User Management/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Add User/i }));

    const dialog = await screen.findByRole('dialog');
    await user.click(
      within(dialog).getByRole('button', { name: /Create User/i })
    );

    expect(
      await within(dialog).findByText(/Full name must be at least 2 characters/i)
    ).toBeInTheDocument();

    await user.type(
      within(dialog).getByLabelText(/Full Name/i),
      'Katherine Sterling'
    );
    await user.type(
      within(dialog).getByLabelText(/Email Address/i),
      'katherine@nexusadmin.io'
    );
    await user.type(
      within(dialog).getByLabelText(/Phone Number/i),
      '+1 415 555 0199'
    );

    await user.click(
      within(dialog).getByRole('button', { name: /Create User/i })
    );

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Katherine Sterling')).toBeInTheDocument();
  });

  it('supports filtering products and opening Product Detail Drawer', async () => {
    const user = userEvent.setup();
    renderApp('/products');

    expect(
      await screen.findByRole('heading', { name: /Product Management/i })
    ).toBeInTheDocument();

    const searchInput = screen.getByLabelText(/Search products/i);
    await user.type(searchInput, 'Keychron');

    expect(
      await screen.findByText('Keychron Q1 Pro Mechanical')
    ).toBeInTheDocument();
    await user.click(screen.getByText('Keychron Q1 Pro Mechanical'));

    expect(await screen.findByRole('dialog')).toHaveTextContent(
      'Product Overview'
    );
  });

  it('opens Order Detail modal, shows tracking timeline, and updates order status', async () => {
    const user = userEvent.setup();
    renderApp('/orders');

    expect(
      await screen.findByRole('heading', { name: /Order Management/i })
    ).toBeInTheDocument();

    const inspectButtons = screen.getAllByRole('button', {
      name: /Inspect order/i,
    });
    await user.click(inspectButtons[0]);

    const modal = await screen.findByRole('dialog');
    expect(
      within(modal).getByLabelText(/Order tracking timeline/i)
    ).toBeInTheDocument();

    const statusSelect = within(modal).getByLabelText(/Update order status/i);
    await user.selectOptions(statusSelect, 'Delivered');

    await waitFor(() => {
      expect(
        within(modal).getByText('Delivered', { selector: 'span' })
      ).toBeInTheDocument();
    });
  });

  it('toggles theme between light and dark modes in TopNavbar', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await screen.findByRole('heading', { name: /Executive Overview/i });
    const themeBtn = screen.getByRole('button', {
      name: /Switch to dark mode/i,
    });
    await user.click(themeBtn);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(
      screen.getByRole('button', { name: /Switch to light mode/i })
    ).toBeInTheDocument();
  });

  it('loads Global Search suggestions and navigates cleanly across routes', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await screen.findByRole('heading', { name: /Executive Overview/i });
    const searchBox = screen.getByRole('combobox', { name: /Global search/i });
    await user.type(searchBox, 'ORD-9001');

    const option = await screen.findByRole('option');
    await user.click(option);

    expect(
      await screen.findByRole('heading', { name: /Order Management/i })
    ).toBeInTheDocument();
  });

  it.each([
    ['/analytics', /Advanced Analytics/i],
    ['/customers', /Customer Directory/i],
    ['/transactions', /Transactions & Billing/i],
    ['/reports', /Reports Center/i],
    ['/messages', /Messages Inbox/i],
    ['/notifications', /Notifications/i],
    ['/settings', /^Settings$/i],
    ['/help', /Help & Support/i],
  ])('renders route %s cleanly', async (route, headingRegex) => {
    renderApp(route);
    expect(
      await screen.findByRole('heading', { name: headingRegex })
    ).toBeInTheDocument();
  });
});
