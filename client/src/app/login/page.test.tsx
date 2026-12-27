import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const useConfigs = vi.hoisted(() => vi.fn());

vi.mock("next-intl", () => ({ useExtracted: () => (message: string) => message }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock("@/lib/configs", () => ({ useConfigs }));
vi.mock("@/lib/auth", () => ({
  authClient: { useActiveOrganization: () => ({ data: null, isPending: false }) },
}));
vi.mock("@/lib/userStore", () => ({ userStore: {} }));
vi.mock("@/components/SpinningGlobe", () => ({ SpinningGlobe: () => null }));

import LoginPage from "./page";

afterEach(cleanup);

describe("login page registration link", () => {
  it.each([
    { state: "loading", isLoading: true, configs: undefined, visible: false },
    { state: "unavailable", isLoading: false, configs: undefined, visible: false },
    { state: "disabled", isLoading: false, configs: { disableSignup: true }, visible: false },
    { state: "enabled", isLoading: false, configs: { disableSignup: false }, visible: true },
  ])("keeps login available when registration config is $state", ({ isLoading, configs, visible }) => {
    useConfigs.mockReturnValue({ isLoading, configs });
    render(<LoginPage />);

    expect(screen.getByRole("button", { name: "Login" })).toBeTruthy();
    const signup = screen.queryByRole("link", { name: "Sign up" });
    expect(signup?.getAttribute("href")).toBe(visible ? "/signup" : undefined);
  });
});
