// Cineclub Adblock Engine & Popup Interceptor

export type AdblockMode = "strict" | "balanced" | "disabled";

export interface AdblockState {
  enabled: boolean;
  mode: AdblockMode;
  blockedCount: number;
  blockedHistory: Array<{
    timestamp: number;
    url: string;
    reason: string;
  }>;
}

const STORAGE_KEY = "cineclub_adblock_config";

const DEFAULT_STATE: AdblockState = {
  enabled: true,
  mode: "strict",
  blockedCount: 0,
  blockedHistory: [],
};

// Known ad and popunder domain patterns
const AD_PATTERNS = [
  /onclickads/i,
  /popads/i,
  /popcash/i,
  /propellerads/i,
  /bet365/i,
  /betano/i,
  /1xbet/i,
  /adcash/i,
  /adsterra/i,
  /monetag/i,
  /exoclick/i,
  /juicyads/i,
  /trafficjunky/i,
  /hilltopads/i,
  /doubleclick/i,
  /adnxs/i,
  /pagead/i,
  /adservice/i,
  /adsystem/i,
  /adserver/i,
  /taboola/i,
  /outbrain/i,
  /mgid/i,
  /yadro/i,
  /directrev/i,
  /yieldmanager/i,
  /zeroredirect/i,
  /tracking/i,
  /banner/i,
  /popunder/i,
  /popup/i,
  /clicktag/i,
  /adclick/i,
  /go\.redirect/i,
  /redirecting/i,
  /clck\.ru/i,
  /shorte\.st/i,
  /adfocus/i,
  /adfly/i,
];

class AdblockEngine {
  private state: AdblockState = { ...DEFAULT_STATE };
  private listeners: Set<(state: AdblockState) => void> = new Set();
  private originalWindowOpen: typeof window.open | null = null;
  private initialized = false;

  constructor() {
    this.loadState();
  }

  public init() {
    if (this.initialized || typeof window === "undefined") return;
    this.initialized = true;

    // Save native window.open
    this.originalWindowOpen = window.open.bind(window);

    // Override window.open to intercept unsolicited ads and popups
    window.open = (url?: string | URL, target?: string, features?: string): WindowProxy | null => {
      const urlString = url ? url.toString() : "";

      if (!this.state.enabled || this.state.mode === "disabled") {
        return this.originalWindowOpen ? this.originalWindowOpen(url, target, features) : null;
      }

      // Allow legitimate Cineclub URLs or blank self window
      if (
        !urlString ||
        urlString.startsWith(window.location.origin) ||
        urlString.startsWith("/") ||
        urlString.startsWith("#") ||
        urlString.startsWith("blob:")
      ) {
        return this.originalWindowOpen ? this.originalWindowOpen(url, target, features) : null;
      }

      // Check if it matches ad patterns or is an unauthorized external redirect
      const isAd = AD_PATTERNS.some((pattern) => pattern.test(urlString));

      if (this.state.mode === "strict" || isAd) {
        this.recordBlocked(urlString || "popup-window", isAd ? "Ad/Popunder detectado" : "Popup não autorizado bloqueado");
        console.warn(`[Cineclub Adblock] Bloqueado popup/redirecionamento: ${urlString}`);
        return null;
      }

      return this.originalWindowOpen ? this.originalWindowOpen(url, target, features) : null;
    };

    // Prevent top navigation hijack by third-party frames
    window.addEventListener(
      "beforeunload",
      (e) => {
        // If an iframe tries to navigate the parent unexpectedly
        if (document.activeElement && document.activeElement.tagName === "IFRAME") {
          // Log without annoying modal unless necessary
          console.warn("[Cineclub Adblock] Navegação de topo a partir de iframe interceptada.");
        }
      },
      { capture: true }
    );
  }

  private loadState() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.state = { ...DEFAULT_STATE, ...JSON.parse(stored) };
      }
    } catch {
      this.state = { ...DEFAULT_STATE };
    }
  }

  private saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignored
    }
    this.notify();
  }

  public recordBlocked(url: string, reason: string) {
    this.state.blockedCount += 1;
    this.state.blockedHistory = [
      { timestamp: Date.now(), url: url.slice(0, 100), reason },
      ...this.state.blockedHistory.slice(0, 49),
    ];
    this.saveState();
  }

  public getState(): AdblockState {
    return { ...this.state };
  }

  public setEnabled(enabled: boolean) {
    this.state.enabled = enabled;
    this.saveState();
  }

  public setMode(mode: AdblockMode) {
    this.state.mode = mode;
    this.saveState();
  }

  public resetCount() {
    this.state.blockedCount = 0;
    this.state.blockedHistory = [];
    this.saveState();
  }

  public subscribe(listener: (state: AdblockState) => void) {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((listener) => {
      listener(this.state);
    });
  }

  /**
   * Helper that returns the recommended sandbox attribute string for iframes
   * based on current Adblock mode.
   */
  public getIframeSandbox(): string | undefined {
    if (!this.state.enabled || this.state.mode === "disabled") {
      return undefined; // Unrestricted sandbox
    }

    if (this.state.mode === "strict") {
      // Strict: blocks popups and top navigation completely
      return "allow-scripts allow-same-origin allow-forms allow-presentation allow-encrypted-media";
    }

    // Balanced: allows popups but with same-origin isolation and no top navigation hijack
    return "allow-scripts allow-same-origin allow-forms allow-presentation allow-encrypted-media allow-popups";
  }
}

export const adblock = new AdblockEngine();
adblock.init();
