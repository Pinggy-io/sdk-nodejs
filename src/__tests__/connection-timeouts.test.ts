import { describe, test, expect, jest } from "@jest/globals";
import { Config } from "../bindings/config";
import { TunnelConfiguration } from "../tunnelConfiguration";

// Mock addon: every native call is a jest.fn(); config creation succeeds and
// no native exception is pending.
function createMockAddon(overrides: Record<string, any> = {}): any {
  const fns: Record<string, any> = {
    createConfig: jest.fn(() => 1),
    getLastException: jest.fn(() => null),
    ...overrides,
  };
  return new Proxy(fns, {
    get(target, prop: string) {
      if (!(prop in target)) {
        target[prop] = jest.fn();
      }
      return target[prop];
    },
  });
}

describe("connectTimeoutMs / establishTimeoutMs validation", () => {
  const fields = ["connectTimeoutMs", "establishTimeoutMs"] as const;

  test.each(fields)("%s accepts unset and integers from 1 to 4294967295", (field) => {
    for (const value of [undefined, 1, 30000, 0xffffffff]) {
      expect(() => new TunnelConfiguration({ [field]: value }).validate()).not.toThrow();
    }
  });

  test.each(fields)("%s rejects 0, negatives, fractions, NaN, out-of-range and non-numbers", (field) => {
    for (const value of [0, -1, 1.5, NaN, 0x100000000, "5000"]) {
      expect(() => new TunnelConfiguration({ [field]: value as any }).validate()).toThrow(
        new RegExp(`Invalid ${field}`),
      );
    }
  });

  test("timeouts are validated even when autoReconnect is off", () => {
    expect(() => new TunnelConfiguration({ autoReconnect: false, connectTimeoutMs: 0 }).validate()).toThrow(
      /Invalid connectTimeoutMs/,
    );
  });
});

describe("Config applies connection timeouts", () => {
  const forwarding = "localhost:3000";

  test("sets both timeouts on the native config when provided", () => {
    const addon = createMockAddon();
    new Config(addon, { forwarding, connectTimeoutMs: 5000, establishTimeoutMs: 12000 });

    expect(addon.configSetConnectTimeoutMs).toHaveBeenCalledWith(1, 5000);
    expect(addon.configSetEstablishTimeoutMs).toHaveBeenCalledWith(1, 12000);
  });

  test("leaves the libpinggy defaults alone when not provided", () => {
    const addon = createMockAddon();
    new Config(addon, { forwarding });

    expect(addon.configSetConnectTimeoutMs).not.toHaveBeenCalled();
    expect(addon.configSetEstablishTimeoutMs).not.toHaveBeenCalled();
  });

  test("does not reach the native config with an invalid value", () => {
    const addon = createMockAddon();
    expect(() => new Config(addon, { forwarding, establishTimeoutMs: -1 })).toThrow(/Invalid establishTimeoutMs/);
    expect(addon.configSetEstablishTimeoutMs).not.toHaveBeenCalled();
  });

  test("getters return the native values", () => {
    const addon = createMockAddon({
      configGetConnectTimeoutMs: jest.fn(() => 5000),
      configGetEstablishTimeoutMs: jest.fn(() => 30000),
    });
    const config = new Config(addon, { forwarding });

    expect(config.getConnectTimeoutMs()).toBe(5000);
    expect(config.getEstablishTimeoutMs()).toBe(30000);
    expect(addon.configGetConnectTimeoutMs).toHaveBeenCalledWith(1);
    expect(addon.configGetEstablishTimeoutMs).toHaveBeenCalledWith(1);
  });
});
