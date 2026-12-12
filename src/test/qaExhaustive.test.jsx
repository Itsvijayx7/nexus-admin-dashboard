import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { createAppStore } from '../store';
import App from '../App';
import { clearAllNexusStorage } from '../utils/storage';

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

describe('Exhaustive Interactive QA Suite', () => {
  beforeEach(() => {
    localStorage.clear();
    clearAllNexusStorage();
    document.documentElement.classList.remove('dark');
  });

  it('supports User edit, single delete confirmation, pagination, sorting, and CSV export', async () => {
    const user = userEvent.setup();
    const createObjectUrlSpy = vi.spyOn(window.URL, 'createObjectURL');
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    renderApp('/users');

    expect(
      await screen.findByRole('heading', { name: /User Management/i })
    ).toBeInTheDocument();

    // CSV Export
    await user.click(screen.getByRole('button', { name: /Export CSV/i }));
    expect(createObjectUrlSpy).toHaveBeenCalled();
    expect(anchorClickSpy).toHaveBeenCalled();

    // Edit first visible user
    const editButtons = screen.getAllByRole('button', { name: /^Edit /i });
    await user.click(editButtons[0]);
    const editModal = await screen.findByRole('dialog');
    const nameInput = within(editModal).getByLabelText(/Full Name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Edited QA Name');
    await user.click(
      within(editModal).getByRole('button', { name: /Save Changes/i })
    );

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Edited QA Name')).toBeInTheDocument();

    // Delete that user with confirmation modal
    await user.click(
      screen.getByRole('button', { name: /Delete Edited QA Name/i })
    );
    const confirmModal = await screen.findByRole('dialog');
    await user.click(
      within(confirmModal).getByRole('button', { name: /Delete user/i })
    );

    await waitFor(() => {
      expect(screen.queryByText('Edited QA Name')).not.toBeInTheDocument();
    });

    // Pagination: navigate to page 2
    const nextBtn = screen.getByRole('button', { name: /Next page/i });
    await user.click(nextBtn);
    expect(screen.getByText(/Showing/i).parentElement).toHaveTextContent('11–20');

    // Sorting: toggle sort by User column
    await user.click(screen.getByRole('button', { name: /^User$/i }));
    await user.click(screen.getByRole('button', { name: /^User$/i }));

    anchorClickSpy.mockRestore();
  });

  it('supports bulk selection and bulk delete in User Management', async () => {
    const user = userEvent.setup();
    renderApp('/users');
    await screen.findByRole('heading', { name: /User Management/i });

    const selectAll = screen.getByRole('checkbox', {
      name: /Select all visible rows/i,
    });
    await user.click(selectAll);

    const bulkBtn = await screen.findByRole('button', {
      name: /Delete \(10\)/i,
    });
    await user.click(bulkBtn);

    const confirmModal = await screen.findByRole('dialog');
    await user.click(
      within(confirmModal).getByRole('button', { name: /Delete 10 users/i })
    );

    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: /Delete \(10\)/i })
      ).not.toBeInTheDocument();
    });
  });

  it('validates ProductForm and persists Settings & Theme across store reloads', async () => {
    const user = userEvent.setup();
    const productsRender = renderApp('/products');
    await screen.findByRole('heading', { name: /Product Management/i });

    // Every rendered product image has a valid SVG data URI
    const images = document.querySelectorAll('img');
    expect(images.length).toBeGreaterThan(0);
    images.forEach((img) => {
      expect(img.getAttribute('src')).toMatch(/^data:image\/svg\+xml/);
    });

    // Open Add Product and test validation
    await user.click(screen.getByRole('button', { name: /Add Product/i }));
    const dialog = await screen.findByRole('dialog');
    await user.click(
      within(dialog).getByRole('button', { name: /Add Product/i })
    );
    expect(
      await within(dialog).findByText(
        /Product name must be at least 2 characters/i
      )
    ).toBeInTheDocument();
    productsRender.unmount();

    // Verify Settings persistence in LocalStorage
    const settingsRender = renderApp('/settings?tab=appearance');
    await screen.findByText(/Theme & Layout Preferences/i);
    await user.click(screen.getByRole('button', { name: /^Dark Mode/i }));
    settingsRender.unmount();

    // Fresh Redux store reads persisted dark theme from LocalStorage
    const freshStore = createAppStore();
    expect(freshStore.getState().ui.settings.appearance.theme).toBe('dark');
  });

  it('supports Security password mismatch validation and Help ticket submission', async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp('/settings?tab=security');

    await screen.findByText(/Security Controls/i);
    await user.type(screen.getByLabelText(/Current Password/i), 'OldPass123');
    await user.type(screen.getByLabelText(/^New Password$/i), 'NewPass123');
    await user.type(
      screen.getByLabelText(/Confirm New Password/i),
      'Mismatch1'
    );
    await user.click(screen.getByRole('button', { name: /Update Password/i }));

    expect(
      await screen.findByText(/Passwords do not match/i)
    ).toBeInTheDocument();
    unmount();

    renderApp('/help');
    await screen.findByRole('heading', { name: /Help & Support/i });
    await user.type(
      screen.getByLabelText(/Subject/i),
      'Webhook latency inquiry'
    );
    await user.type(
      screen.getByPlaceholderText(/Include steps to reproduce/i),
      'Investigating checkout event webhook delivery delay.'
    );
    await user.click(screen.getByRole('button', { name: /Submit Request/i }));

    expect(
      await screen.findByText(/Webhook latency inquiry/i)
    ).toBeInTheDocument();
  });

  it('supports sending replies in Messages and generating Reports', async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp('/messages');
    await screen.findByRole('heading', { name: /Messages Inbox/i });

    const replyInput = screen.getByLabelText(/Message reply input/i);
    await user.type(replyInput, 'Confirmed consolidated freight delivery.');
    await user.click(screen.getByRole('button', { name: /^Send$/i }));

    const matches = await screen.findAllByText(
      'Confirmed consolidated freight delivery.'
    );
    expect(matches.length).toBeGreaterThanOrEqual(2);
    unmount();

    renderApp('/reports');
    await screen.findByRole('heading', { name: /Reports Center/i });
    await user.selectOptions(screen.getByLabelText(/Report Type/i), 'sales');
    expect(
      await screen.findByRole('heading', { name: /Sales Performance Report/i })
    ).toBeInTheDocument();
  });
});
