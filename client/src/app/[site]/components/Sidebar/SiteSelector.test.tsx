import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OrganizationSelector } from "@/components/OrganizationSelector";
import { SiteSelector } from "./SiteSelector";

const mocks = vi.hoisted(() => ({
  setActive: vi.fn(),
  toastError: vi.fn(),
  pathname: "/7/main",
  organizationCount: 2,
  embedded: false,
  role: "viewer" as string | null,
  organizations: [
    { id: "one", name: "Alpha" },
    { id: "two", name: "Beta" },
  ],
}));

vi.mock("next-intl", () => ({ useExtracted: () => (message: string) => message }));
vi.mock("next/navigation", () => ({ useRouter: () => ({}), usePathname: () => mocks.pathname }));
vi.mock("@/lib/auth", () => ({
  authClient: {
    useActiveOrganization: () => ({ data: mocks.organizations[0] }),
    organization: { setActive: mocks.setActive },
  },
}));
vi.mock("@/api/admin/hooks/useOrganizations", () => ({
  useUserOrganizations: () => ({ data: mocks.organizations.slice(0, mocks.organizationCount) }),
}));
vi.mock("@/api/admin/hooks/useSites", () => ({
  useGetSite: () => ({ data: { name: "Writer", role: mocks.role } }),
  useGetSitesFromOrg: () => ({ data: { sites: [] } }),
}));
vi.mock("@/lib/store", () => ({ useStore: () => ({ site: "7" }) }));
vi.mock("@/lib/userStore", () => ({ userStore: () => ({ user: { id: "viewer" } }) }));
vi.mock("@/hooks/usePermissions", () => ({ useCanInOrg: () => false }));
vi.mock("@/app/[site]/utils", () => ({ useEmbedablePage: () => mocks.embedded }));
vi.mock("@/app/components/AddSite", () => ({ AddSite: () => null }));
vi.mock("@/components/Favicon", () => ({ Favicon: () => null }));
vi.mock("@/components/ui/sonner", () => ({ toast: { error: mocks.toastError } }));

beforeEach(() => {
  mocks.role = "viewer";
  mocks.organizationCount = 2;
  mocks.embedded = false;
  mocks.pathname = "/7/main";
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function selectBeta() {
  const onChange = vi.fn();
  render(<OrganizationSelector onOrganizationChange={onChange} />);
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
  fireEvent.keyDown(screen.getByRole("option", { name: "Beta" }), { key: "Enter" });
  return onChange;
}

describe("organization switching", () => {
  it("shows the organization switcher to members inside the site popover", () => {
    render(<SiteSelector />);
    fireEvent.click(screen.getByRole("button", { name: "Writer" }));
    expect(screen.getByRole("combobox", { name: "Select an organization" })).toBeTruthy();
  });

  it.each([{ role: null }, { pathname: "/7/012345abcdef/main" }, { organizationCount: 1 }, { embedded: true }])(
    "omits the switcher for %o",
    options => {
      Object.assign(mocks, options);
      render(<SiteSelector />);
      fireEvent.click(screen.getByRole("button", { name: "Writer" }));
      expect(screen.queryByRole("combobox")).toBeNull();
    }
  );

  it("only navigates once after the server accepts the selection", async () => {
    mocks.setActive.mockResolvedValueOnce({ error: null });
    const onChange = selectBeta();
    expect(onChange).not.toHaveBeenCalled();
    await waitFor(() => expect(onChange).toHaveBeenCalledOnce());
    expect(mocks.setActive).toHaveBeenCalledWith({ organizationId: "two" });
  });

  it.each(["refused", "offline"])("restores the active organization on %s", async failure => {
    if (failure === "refused") mocks.setActive.mockResolvedValueOnce({ error: { message: "Denied" } });
    else mocks.setActive.mockRejectedValueOnce(new Error("Offline"));
    const onChange = selectBeta();
    await waitFor(() => expect(mocks.toastError).toHaveBeenCalledOnce());
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("combobox").textContent).toContain("Alpha");
  });
});
