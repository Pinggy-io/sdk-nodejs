import { PinggyError } from "./bindings/exception.js";
import { isIP } from "node:net";

/**
 * Configuration for modifying HTTP headers in tunnel requests.
 *
 * @group Types
 * @public
 *
 * @example
 * ```typescript
 * // Add a custom header
 * { key: "X-Custom-Header", value: ["my-value"], type: "add" }
 *
 * // Remove a header (value should be undefined, null, or empty array)
 * { key: "X-Unwanted-Header", type: "remove" }
 * // or
 * { key: "X-Unwanted-Header", value: null, type: "remove" }
 * // or
 * { key: "X-Unwanted-Header", value: [], type: "remove" }
 *
 * // Update an existing header
 * { key: "User-Agent", value: ["MyApp/1.0"], type: "update" }
 * ```
 */
export type HeaderModification = {
  /** The header key. */
  key: string;

  /**
   * The header value. Required for "add" and "update" types.
   * For "remove" type, this field should be undefined, null, or an empty array.
   */
  value?: string[] | null;

  /**
   * The action to perform: add, remove, or update.
   */
  type: "add" | "remove" | "update";
};
/**
 * @group Types
 * @public
 */

export type ForwardingEntry = {
  /**
   *   The local address to forward to. Format: `[protocol://][host]:port`.
   *   The `protocol` is primarily used to determine if `local_server_tls` should be
   *   enabled for this specific rule (e.g., `https://`). It is ignored otherwise.
   */

  address: string;
  /**
   * The tunnel type for this forwarding rule.
   * One of: "http", "tcp", "tls", "udp", "tlstcp".
   * @see {@link TunnelType}
   */

  type: TunnelType;
  
  /**
   *  (Optional) The remote address to bind to. Format: `[host][:port]`.
   *   An empty string or undefined means the server will assign a default binding.
   *   The hostname is ignored for TCP and UDP tunnels. Any schema provided will be ignored.
   */
  listenAddress?: string;
};

export type RemoteManagementConfig = {
  /**
   * Remote management server URL. e.g. "wss://dashboard.pinggy.io"
   */
  serverUrl: string;
  /**
   * Authentication token for remote management.
   */
  apiKey: string;
};

/**
 * Advanced SSL and additional options for Pinggy tunnels.
 *
 * @group Types
 * @public
 */

export type Optional = {
  /**
   * SNI server name for the Pinggy servers.
   * @example "a.pinggy.io"
   */
  sniServerName?: string;
  /**
   * Whether to use SSL for tunnel setup.
   * @default false
   */
  ssl?: boolean;
  /**
   * Optional command prefix for the tunnel.
   * @example "--tcp"
   */
  additionalArguments?: string;
  /**
   * Used in the `pinggy-cli` to specify file path
   */
  serve?: string;
  /**
   * Used in the `pinggy-cli` to specify remote management server url
   */
  manage?: string;
  /**
   * Used in the `pinggy-cli` to specify remote management configs
   */
  remoteManagement?: RemoteManagementConfig;
  /**
   * Used in the `pinggy-cli` to enable/disable TUI
   */
  noTui?: boolean;
};

export const enum TunnelType {
  Http = "http",
  Tcp = "tcp",
  Tls = "tls",
  Udp = "udp",
  TlsTcp = "tlstcp",
}

/**
 * PROXY protocol version used when HAProxy support is enabled on a tunnel.
 *
 * @group Types
 * @public
 */
export const enum HaProxyVersion {
  V1 = "v1",
  V2 = "v2",
}

/** Basic authentication item with username and password.
 *
 * @group Types
 * @public
 */
export type BasicAuthItem = { username: string; password: string };

/**
 * Configuration options for creating Pinggy tunnels.
 *
 * @group Types
 * @public
 * @example
 * ```typescript
 * const options: TunnelConfigurationV1 = {
 *   forwarding: "localhost:3000",
 *   basicAuth: [{ username: "user", password: "pass" }]
 * };
 * ```
 */
export type TunnelConfigurationV1 = {
  /**
   * Version of the Tunnel Config Spec. e.g. 1.0.
   */
  version?: string;
  /**
   * Name of the tunnel configuration. e.g. my RDP tunnel
   */
  name?: string;
  /**
   * id of the config to map a configuration to a tunnel - used by app and remote management
   */
  configId?: string;
  /**
   * If false, adds -o StrictHostKeyChecking=no in SSH. Ignored by SDKs.
   **/
  hostKeyCheck?: boolean;
  /**
   * One of "bash", "cmd", "powershell", "zsh". Ignored by SDKs.
   **/
  platformValue?: string;
  /**
   * If true, display QR code in SSH command. Ignored by SDKs.
   */
  isQRCode?: boolean;
  /**
   * Server address to connect to.
   * @example "connect.pinggy.io"
   */
  serverAddress?: string;
  /**
   * Authentication token for the tunnel.
   * @example "tk_123abc456def"
   */
  token?: string;
  /**
   * Forwarding can either be a string, or a list of objects. But it is required - at least empty string or empty list.
   * When using the object form, each entry must include a `type` (see {@link TunnelType}).
   * @example "http://localhost:3000" or [{ address: "http://localhost:3000", type: TunnelType.Http }, { listenAddress: "0.tcp.pinggy.io:12345", address: "http://localhost:4000", type: TunnelType.Tcp }]
   */
  forwarding?: string | ForwardingEntry[] | null;
  /**
   * Local address for web debugger.
   * @example "localhost:8080"
   */
  webDebugger?: string;
  /**
   * List of whitelisted IP addresses that can access the tunnel.
   * @example ["192.168.1.1", "10.0.0.1"]
   */
  ipWhitelist?: string[];
  /**
   * Basic authentication credentials (username: password).
   * @example [{ username: "user", password: "pass" }]
   * @see {@link BasicAuthItem}
   */
  basicAuth?: BasicAuthItem[];
  /**
   * List of bearer authentication tokens.
   * @example ["token123", "token456"]
   */
  bearerTokenAuth?: string[];
  /**
   * List of header modification rules.
   * @see {@link HeaderModification}
   */
  headerModification?: HeaderModification[];
  /**
   * Enable X-Forwarded-For header to pass client IP information.
   * @default false
   */
  xForwardedFor?: boolean;
  /**
   * Only allow HTTPS connections to the tunnel.
   * @default false
   */
  httpsOnly?: boolean;
  /**
   * Forward the full request URL to the backend service.
   * @default false
   */
  originalRequestUrl?: boolean;
  /**
   * Allow CORS preflight (OPTIONS) requests.
   * @default false
   */
  allowPreflight?: boolean;
  /**
   * Disable reverse proxy behavior.
   * @default true
   */
  reverseProxy?: boolean;
  /**
   * Enable the HAProxy PROXY protocol header on the tunnel, so the local
   * server can recover the original client address.
   *
   * Only supported on TCP tunnels: the first {@link ForwardingEntry} must use
   * `TunnelType.Tcp`, otherwise validation fails. Additional forwarding
   * entries may use any type.
   * @see {@link HaProxyVersion}
   * @example HaProxyVersion.V1
   */
  haProxy?: HaProxyVersion;
  /**
   * Advanced SSL and additional configuration options.
   * @see {@link Optional}
   */
  optional?: Optional;
  /**
   * Force specific tunnel settings or bypass certain restrictions.
   * @default false
   */
  force?: boolean;
  /**
   * Auto-reconnect configuration for the tunnel.
   * @default false
   */
  autoReconnect?: boolean;
  /** Time interval (in seconds) between reconnection attempts.
   * @default 5
   */
  reconnectInterval?: number;
  /** Maximum number of reconnection attempts before giving up.
   * 0 means unlimited: keep retrying every `reconnectInterval` seconds for
   * as long as the outage lasts (this mirrors libpinggy's own semantics).
   * @default 20
   */
  maxReconnectAttempts?: number;
  /**
   * Timeout, in milliseconds, for connecting to the Pinggy server: the TCP
   * connect plus the TLS handshake. When it expires the attempt fails and,
   * if `autoReconnect` is on, a reconnect is scheduled.
   * Must be an integer from 1 to 4294967295.
   * @default 30000
   */
  connectTimeoutMs?: number;
  /**
   * Timeout, in milliseconds, for establishing the tunnel once connected:
   * session setup, authentication and the first forwarding. When it expires
   * the attempt fails and, if `autoReconnect` is on, a reconnect is scheduled.
   * Must be an integer from 1 to 4294967295.
   * @default 30000
   */
  establishTimeoutMs?: number;
  /**
   *  Keep-alive interval for SSH and heartbeat for SDK, in seconds. Set to 0 to disable.
   */
  keepAliveInterval?: number;
};

export class TunnelConfiguration implements TunnelConfigurationV1 {
  public forwarding?: string | ForwardingEntry[] | null;
  public token?: string;
  public serverAddress?: string;
  public webDebugger?: string;
  public ipWhitelist?: string[];
  public basicAuth?: { username: string; password: string }[];
  public bearerTokenAuth?: string[];
  public headerModification?: HeaderModification[];
  public xForwardedFor?: boolean;
  public httpsOnly?: boolean;
  public localServerTls?: string;
  public originalRequestUrl?: boolean;
  public allowPreflight?: boolean;
  public reverseProxy?: boolean;
  public haProxy?: HaProxyVersion;
  public optional?: Optional;
  public force?: boolean;
  public autoReconnect?: boolean;
  public reconnectInterval?: number;
  public maxReconnectAttempts?: number;
  public connectTimeoutMs?: number;
  public establishTimeoutMs?: number;

  private hostPortRegex = /^[a-zA-Z0-9.-]+:\d+$/;
  // IPv4
  private ipv4Regex =
    /^(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;
  // IPv4 with CIDR (/0 - /32)
  private ipv4CidrRegex =
    /^(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\/(?:[0-9]|[1-2]\d|3[0-2])$/;
  // IPv6
  private ipv6Regex = /^((?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|::1|::)$/;
  // IPv6 with CIDR (/0 - /128)
  private ipv6CidrRegex =
    /^((?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|::1|::)\/(?:[0-9]|[1-9]\d|1[01]\d|12[0-8])$/;

  constructor(options: TunnelConfigurationV1 = {}) {
    this.forwarding = options.forwarding;
    this.token = options.token;
    this.serverAddress = options.serverAddress;
    this.webDebugger = options.webDebugger;
    this.ipWhitelist = options.ipWhitelist;
    this.basicAuth = options.basicAuth;
    this.bearerTokenAuth = options.bearerTokenAuth;
    this.headerModification = options.headerModification;
    this.xForwardedFor = options.xForwardedFor;
    this.httpsOnly = options.httpsOnly;
    this.originalRequestUrl = options.originalRequestUrl;
    this.allowPreflight = options.allowPreflight;
    this.reverseProxy = options.reverseProxy;
    this.haProxy = options.haProxy;
    this.optional = options.optional;
    this.force = options.force;
    this.autoReconnect = options.autoReconnect;
    this.reconnectInterval = options.reconnectInterval;
    this.maxReconnectAttempts = options.maxReconnectAttempts;
    this.connectTimeoutMs = options.connectTimeoutMs;
    this.establishTimeoutMs = options.establishTimeoutMs;
  }

  /**
   * Get SSL configuration.
   * @returns SSL setting from advanced options
   */
  getSsl(): boolean | undefined {
    return this.optional?.ssl;
  }

  /**
   * Get SNI server name configuration.
   * @returns SNI server name from advanced options
   */
  getSniServerName(): string | undefined {
    if (this.optional?.sniServerName) {
      return this.optional?.sniServerName;
    }
    return this.getSniFromServerAddress();
  }

  /**
   * Get additional arguments configuration.
   * @returns Additional arguments from advanced options
   */
  getAdditionalArguments(): string | undefined {
    return this.optional?.additionalArguments;
  }

  /**
   * Get all advanced options.
   * @returns The complete advanced options object
   */
  getOptions(): Optional | undefined {
    return this.optional;
  }

  /**
   * Get Local Server TLS configuration.
   * @returns Local Server TLS hostname
   */
  getLocalServerTls(): string | undefined {
    // Try to infer from the primary forwarding address
    const primaryAddress = this.getForwardingPrimary();
    if (primaryAddress) {
      try {
        const maybeUrl = new URL(primaryAddress);
        const proto = maybeUrl.protocol.toLowerCase();
        if (proto === "https:") {
          return TunnelConfiguration.getHostnameFromUrl(maybeUrl);
        }
      } catch {
        // Not a URL, cannot infer TLS info
      }
    }
    return undefined;
  }

  private static getHostnameFromUrl(u: URL): string | undefined {
    return u.hostname || undefined;
  }

  getForwardingPrimary(): string | undefined {
    const f = this.forwarding;
    if (!f) return undefined;
    if (typeof f === "string") return f;
    if (Array.isArray(f) && f.length > 0) {
      const primary = f.find(
        (e: ForwardingEntry) =>
          !e.listenAddress || e.listenAddress.trim() === "",
      );
      return (primary ?? f[0]).address;
    }
    return undefined;
  }

  getForwardingObjects(): string | null {
    const f = this.forwarding;
    if (!f) null;
    if (typeof f === "string") return null;
    return JSON.stringify(f);
  }

  getForwardingKind(): "string" | "array" | "none" {
    if (!this.forwarding) return "none";
    return typeof this.forwarding === "string"
      ? "string"
      : Array.isArray(this.forwarding)
        ? "array"
        : "none";
  }

  getAdditionalForwarding(): ForwardingEntry[] {
    const f = this.forwarding;
    if (!f) return [];
    if (typeof f === "string") return [];
    const primary = f.find(
      (e: ForwardingEntry) => !e.listenAddress || e.listenAddress.trim() === "",
    );
    return f.filter((e: ForwardingEntry) => e !== primary);
  }

  /**
   * Validates the current configuration and throws errors if any issues are found.
   * @throws {Error} When validation fails
   */
  validate(): void {
    const errors: string[] = [];

    // TODO: Validate forwarding

    // Validate IP whitelist
    if (this.ipWhitelist && this.ipWhitelist.length > 0) {
      this.ipWhitelist.forEach((ip, index) => {
        if (!this.isValidIPorCIDR(ip)) {
          errors.push(`Invalid IP address at index ${index}: ${ip}`);
        }
      });
    }

    // Validate basic auth
    if (this.basicAuth && this.basicAuth.length > 0) {
      this.basicAuth.forEach((auth, index) => {
        if (!auth.username || auth.username.trim() === "") {
          errors.push(
            `Basic auth entry at index ${index} must have a username`,
          );
        }
        if (!auth.password || auth.password.trim() === "") {
          errors.push(
            `Basic auth entry at index ${index} must have a password`,
          );
        }
      });
    }

    // Validate bearer tokens
    if (this.bearerTokenAuth && this.bearerTokenAuth.length > 0) {
      this.bearerTokenAuth.forEach((token, index) => {
        if (!token || token.trim() === "") {
          errors.push(`Bearer token at index ${index} cannot be empty`);
        }
      });
    }

    // Validate header modifications
    if (this.headerModification && this.headerModification.length > 0) {
      this.headerModification.forEach((header, index) => {
        if (!header.key || header.key.trim() === "") {
          errors.push(`Header modification at index ${index} must have a key`);
        }

        // For "add" and "update" types, value is optional (header name only is allowed).
        // If a value is provided, it must be an array of non-empty strings.
        if (header.type === "add" || header.type === "update") {
          if (header.value !== undefined && header.value !== null) {
            if (!Array.isArray(header.value)) {
              errors.push(
                `Header modification at index ${index} with type '${header.type}' must have a value array if provided`,
              );
            } else if (
              header.value.some((v) => typeof v !== "string")
            ) {
              errors.push(
                `Header modification at index ${index} has invalid value entries`,
              );
            }
          }
        }

        // For "remove" type, value must be absent (undefined), null, or empty array
        if (header.type === "remove") {
          if (
            header.value !== undefined &&
            header.value !== null &&
            !(Array.isArray(header.value) && header.value.length === 0)
          ) {
            errors.push(
              `Header modification at index ${index} with type 'remove' must not have a value (should be undefined, null, or empty array)`,
            );
          }
        }
      });
    }

    // Validate reconnection settings
    if (this.autoReconnect) {
      if (this.reconnectInterval !== undefined && this.reconnectInterval <= 0) {
        errors.push("Reconnect interval must be greater than 0");
      }
      // 0 is a valid value: libpinggy treats it as "no limit".
      if (
        this.maxReconnectAttempts !== undefined &&
        this.maxReconnectAttempts < 0
      ) {
        errors.push("Max reconnect attempts must be 0 (unlimited) or greater");
      }
    }

    // Validate connection timeouts. libpinggy takes them as uint32
    // milliseconds and has no "disabled" value: 0 would fail every attempt.
    const timeouts: [string, number | undefined][] = [
      ["connectTimeoutMs", this.connectTimeoutMs],
      ["establishTimeoutMs", this.establishTimeoutMs],
    ];
    timeouts.forEach(([name, value]) => {
      if (
        value !== undefined &&
        !(Number.isInteger(value) && value >= 1 && value <= 0xffffffff)
      ) {
        errors.push(
          `Invalid ${name}: ${value}. Must be an integer number of milliseconds from 1 to 4294967295`,
        );
      }
    });

    // Validate HAProxy PROXY protocol version
    if (this.haProxy !== undefined) {
      if (
        !([HaProxyVersion.V1, HaProxyVersion.V2] as string[]).includes(
          this.haProxy,
        )
      ) {
        errors.push(
          `Invalid haProxy version: ${this.haProxy}. Must be "v1" or "v2"`,
        );
      }

      // The PROXY protocol header is only supported on TCP tunnels, so the
      // first forwarding rule must be of type "tcp". Additional forwarding
      // rules may use any type.
      const forwardingKind = this.getForwardingKind();
      if (forwardingKind === "array") {
        const entries = this.forwarding as ForwardingEntry[];
        if (entries.length === 0) {
          errors.push(
            'haProxy can only be used with "tcp" tunnels, but no forwarding rule was provided',
          );
        } else if (entries[0].type !== TunnelType.Tcp) {
          errors.push(
            `haProxy can only be used with "tcp" tunnels, but the first forwarding rule has type: ${entries[0].type ?? "undefined"}`,
          );
        }
      } else {
        errors.push(
          'haProxy can only be used with "tcp" tunnels; specify forwarding as an array whose first entry has type "tcp" (e.g. [{ address: "localhost:7878", type: "tcp" }])',
        );
      }
    }

    // Validate server address
    if (this.serverAddress && !this.isValidAddress(this.serverAddress)) {
      errors.push(`Invalid server address: ${this.serverAddress}`);
    }

    // Validate token format (basic check)
    if (this.token && (this.token.trim() === "" || this.token.length < 10)) {
      errors.push("Token must be at least 10 characters long");
    }

    if (errors.length > 0) {
      throw new PinggyError(
        `Validation failed:\n${errors.map((err) => `- ${err}`).join("\n")}`,
      );
    }
  }

  // TODO: validateForwardingAddress

  private isValidIPorCIDR(ip: string): boolean {
    return (
      this.ipv4Regex.test(ip) ||
      this.ipv4CidrRegex.test(ip) ||
      this.ipv6Regex.test(ip) ||
      this.ipv6CidrRegex.test(ip)
    );
  }

  private isValidAddress(address: string): boolean {
    // Accept raw IP literals (IPv4 or IPv6)
    if (isIP(address) !== 0) {
      return true;
    }

    try {
      new URL(`http://${address}`);
      return true;
    } catch {
      // Check if it's a valid host:port format
      return this.hostPortRegex.test(address);
    }
  }

  private getSniFromServerAddress(): string | undefined {
    if (this.serverAddress?.endsWith("a.pinggy.io")) {
      return "a.pinggy.io";
    }
    if (this.serverAddress?.endsWith("t.pinggy.io")) {
      return "t.pinggy.io";
    }
    return "a.pinggy.io";
  }
}
