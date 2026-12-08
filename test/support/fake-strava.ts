import { type MockInstance, vi } from "vitest";
import { parseStravaJson } from "../../src/strava/id";
import {
	firstNameFor,
	NOW,
	type StravaActivityFixture,
	TEAM_CLUB,
} from "./fixtures";
import { stravaJson } from "./strava-json";

// An in-memory Strava, installed by spying on global fetch. Tests never reach
// the real Strava (constitution Principle V); any other host is recorded as
// unexpected and fails the test on restore().

const CLIENT_ID = "10001";
const CLIENT_SECRET = "test-client-secret";
const TOKEN_LIFETIME = 6 * 3600;

export type FakeEndpoint =
	| "token"
	| "revoke"
	| "clubs"
	| "activity"
	| "activities";

export interface FakeAthlete {
	id: string;
	firstname: string;
	accessToken: string;
	refreshToken: string;
	expiresAt: number;
	scopes: string[];
	clubs: number[];
	tokenGeneration: number;
}

export interface FakeCall {
	endpoint: FakeEndpoint;
	method: string;
	url: URL;
	headers: Headers;
	form: URLSearchParams;
}

export interface FakeRevocation {
	token: string;
	kind: "access" | "refresh" | "unknown";
}

export interface RateHeaders {
	usage: string;
	limit: string;
	readUsage: string;
	readLimit: string;
}

type Override =
	| { status: number; headers?: Record<string, string> }
	| "network";

export interface FakeStrava {
	/** The fake's clock in epoch seconds (token expiry). */
	now: number;
	athletes: Map<string, FakeAthlete>;
	activities: Map<string, StravaActivityFixture & { ownerId: string }>;
	/** Authorization codes accepted by the token exchange. */
	codes: Map<string, string>;
	calls: FakeCall[];
	revocations: FakeRevocation[];
	unexpected: string[];
	/**
	 * The Strava gateway's answer to "does another team hold this person?"
	 * (feature 041 R14), per athlete; `none` if not set. Answered on
	 * `GATEWAY_ORIGIN`, which `withGateway` points a context at.
	 */
	held: Map<string, "connected" | "reconnect" | "none">;
	/**
	 * People another team holds as a rider, not a guest: the gateway's `rider`
	 * (feature 044 R2). Set it with `held` to `connected` or `reconnect`.
	 */
	riders: Set<string>;
	/** Every person the gateway was asked to let go (feature 044 R4). */
	letGo: string[];
	/** The gateway answers 503 to let-go requests. */
	letGoFails: boolean;
	/** The gateway answers 503. */
	gatewayDown: boolean;
	gatewayCalls: { team: string; athleteId: string; auth: string | null }[];
	/**
	 * Gateway routing (feature 046): each report, full list and counts
	 * exchange the gateway was sent, and the status it answers them with.
	 */
	routing: {
		reports: { team: string; athleteId: string; held: boolean }[];
		lists: { team: string; athleteIds: string[] }[];
		exchanges: { team: string; days: unknown[] }[];
		/** What `/counts` answers with. */
		counts: unknown[];
		status: number;
	};
	/** Rate headers on every /api/v3 response; `null` sends none. */
	rateHeaders: RateHeaders | null;
	/**
	 * Whether the list without `after` comes newest first, as Strava's does;
	 * false lists it oldest first, a change on Strava's side (feature 036 FR-026).
	 */
	newestFirst: boolean;
	/**
	 * Where the list sorts an activity by something other than its
	 * `start_date`, by activity id: its real start when the rider hides the
	 * start time and Strava shows midnight + 1 s (feature 036 FR-026).
	 */
	sortedAt: Map<string, string>;
	addAthlete(athlete: Partial<FakeAthlete> & { id: string }): FakeAthlete;
	addActivity(ownerId: string, activity: StravaActivityFixture): void;
	/** The athlete revokes access on Strava: none of their tokens work. */
	deauthorize(athleteId: string): void;
	/** Answers the next call to `endpoint` with `status` (or a network error). */
	failNext(endpoint: FakeEndpoint, override: Override): void;
	callsTo(endpoint: FakeEndpoint): FakeCall[];
	restore(): void;
}

/** The Strava gateway as tests see it (feature 041 R14). */
export const GATEWAY_ORIGIN = "https://gateway.example.test";

export const DEFAULT_SCOPES = ["read", "activity:read", "activity:read_all"];

export function initialTokens(athleteId: string) {
	return {
		accessToken: `access-${athleteId}-0`,
		refreshToken: `refresh-${athleteId}-0`,
	};
}

function json(
	body: unknown,
	status = 200,
	headers: Record<string, string> = {},
): Response {
	// Every `id` a JSON number with all its digits, as Strava sends it; no
	// `id_str` (feature 042).
	return new Response(stravaJson(body), {
		status,
		headers: { "Content-Type": "application/json", ...headers },
	});
}

export function installFakeStrava(): FakeStrava {
	const overrides = new Map<FakeEndpoint, Override[]>();

	const fake: FakeStrava = {
		now: NOW,
		athletes: new Map(),
		activities: new Map(),
		codes: new Map(),
		calls: [],
		revocations: [],
		unexpected: [],
		held: new Map(),
		riders: new Set(),
		letGo: [],
		letGoFails: false,
		gatewayDown: false,
		gatewayCalls: [],
		routing: { reports: [], lists: [], exchanges: [], counts: [], status: 200 },
		rateHeaders: {
			usage: "1,1",
			limit: "200,2000",
			readUsage: "1,1",
			readLimit: "100,1000",
		},
		newestFirst: true,
		sortedAt: new Map(),
		addAthlete(athlete) {
			const full: FakeAthlete = {
				firstname: firstNameFor(athlete.id),
				...initialTokens(athlete.id),
				expiresAt: fake.now + TOKEN_LIFETIME,
				scopes: [...DEFAULT_SCOPES],
				clubs: [TEAM_CLUB.id],
				tokenGeneration: 0,
				...athlete,
			};
			fake.athletes.set(full.id, full);
			return full;
		},
		addActivity(ownerId, activity) {
			fake.activities.set(activity.id, { ...activity, ownerId });
		},
		deauthorize(athleteId) {
			const athlete = fake.athletes.get(athleteId);
			if (athlete) endGrant(athlete);
		},
		failNext(endpoint, override) {
			overrides.set(endpoint, [...(overrides.get(endpoint) ?? []), override]);
		},
		callsTo(endpoint) {
			return fake.calls.filter((c) => c.endpoint === endpoint);
		},
		restore() {
			spy.mockRestore();
			if (fake.unexpected.length > 0) {
				throw new Error(
					`Unexpected outbound fetch: ${fake.unexpected.join(", ")}`,
				);
			}
		},
	};

	function rotate(athlete: FakeAthlete) {
		athlete.tokenGeneration += 1;
		athlete.accessToken = `access-${athlete.id}-${athlete.tokenGeneration}`;
		athlete.refreshToken = `refresh-${athlete.id}-${athlete.tokenGeneration}`;
		athlete.expiresAt = fake.now + TOKEN_LIFETIME;
	}

	function endGrant(athlete: FakeAthlete) {
		athlete.accessToken = `revoked-${athlete.id}`;
		athlete.refreshToken = `revoked-${athlete.id}`;
	}

	function apiHeaders(): Record<string, string> {
		const h = fake.rateHeaders;
		if (!h) return {};
		return {
			"X-RateLimit-Usage": h.usage,
			"X-RateLimit-Limit": h.limit,
			"X-ReadRateLimit-Usage": h.readUsage,
			"X-ReadRateLimit-Limit": h.readLimit,
		};
	}

	function bearer(headers: Headers): FakeAthlete | undefined {
		const token = headers.get("Authorization")?.replace(/^Bearer /, "");
		const athlete = [...fake.athletes.values()].find(
			(a) => a.accessToken === token,
		);
		return athlete && athlete.expiresAt > fake.now ? athlete : undefined;
	}

	function paginate<T>(items: T[], url: URL): T[] {
		const page = Number(url.searchParams.get("page") ?? "1");
		const perPage = Number(url.searchParams.get("per_page") ?? "30");
		return items.slice((page - 1) * perPage, page * perPage);
	}

	function visible(
		activity: StravaActivityFixture,
		athlete: FakeAthlete,
	): boolean {
		return !activity.private || athlete.scopes.includes("activity:read_all");
	}

	function strip({
		ownerId: _,
		...activity
	}: StravaActivityFixture & { ownerId: string }) {
		return activity;
	}

	function token(form: URLSearchParams): Response {
		if (
			form.get("client_id") !== CLIENT_ID ||
			form.get("client_secret") !== CLIENT_SECRET
		) {
			return json({ message: "Bad Request" }, 400);
		}
		const grant = form.get("grant_type");
		if (grant === "authorization_code") {
			const athleteId = fake.codes.get(form.get("code") ?? "");
			const athlete =
				athleteId === undefined ? undefined : fake.athletes.get(athleteId);
			if (!athlete) return json({ message: "Bad Request" }, 400);
			fake.codes.delete(form.get("code") ?? "");
			rotate(athlete);
			return json({
				token_type: "Bearer",
				expires_at: athlete.expiresAt,
				expires_in: TOKEN_LIFETIME,
				refresh_token: athlete.refreshToken,
				access_token: athlete.accessToken,
				athlete: {
					id: athlete.id,
					firstname: athlete.firstname,
					lastname: "Synthetic",
					city: "Synthetic City",
					sex: "M",
					profile: "https://example.invalid/synthetic.jpg",
				},
			});
		}
		if (grant === "refresh_token") {
			const athlete = [...fake.athletes.values()].find(
				(a) => a.refreshToken === form.get("refresh_token"),
			);
			if (!athlete) return json({ message: "Bad Request" }, 400);
			rotate(athlete);
			return json({
				token_type: "Bearer",
				access_token: athlete.accessToken,
				refresh_token: athlete.refreshToken,
				expires_at: athlete.expiresAt,
				expires_in: TOKEN_LIFETIME,
			});
		}
		return json({ message: "Bad Request" }, 400);
	}

	function revoke(headers: Headers, form: URLSearchParams): Response {
		if (
			headers.get("Authorization") !==
			`Basic ${btoa(`${CLIENT_ID}:${CLIENT_SECRET}`)}`
		) {
			return json({ message: "Authorization Error" }, 401);
		}
		const value = form.get("token") ?? "";
		const athlete = [...fake.athletes.values()].find(
			(a) => a.accessToken === value || a.refreshToken === value,
		);
		const kind = !athlete
			? "unknown"
			: athlete.accessToken === value
				? "access"
				: "refresh";
		fake.revocations.push({ token: value, kind });
		if (athlete) endGrant(athlete);
		return new Response(null, { status: 200 });
	}

	function api(endpoint: FakeEndpoint, url: URL, headers: Headers): Response {
		const athlete = bearer(headers);
		if (!athlete) {
			return json({ message: "Authorization Error" }, 401, apiHeaders());
		}
		if (endpoint === "clubs") {
			const clubs = athlete.clubs.map((id) => ({ id, name: `Club ${id}` }));
			return json(paginate(clubs, url), 200, apiHeaders());
		}
		if (endpoint === "activity") {
			const id = url.pathname.split("/").at(-1) ?? "";
			const activity = fake.activities.get(id);
			if (
				!activity ||
				activity.ownerId !== athlete.id ||
				!visible(activity, athlete)
			) {
				return json({ message: "Record Not Found" }, 404, apiHeaders());
			}
			return json(strip(activity), 200, apiHeaders());
		}
		const after = url.searchParams.get("after");
		// With `after` Strava lists oldest first, without it newest first
		// (feature 036 research R3).
		const newestFirst = after === null && fake.newestFirst;
		const sortedAt = (a: { id: string; start_date: string }) =>
			Date.parse(fake.sortedAt.get(a.id) ?? a.start_date);
		const list = [...fake.activities.values()]
			.filter(
				(a) =>
					a.ownerId === athlete.id &&
					visible(a, athlete) &&
					Date.parse(a.start_date) / 1000 > Number(after ?? "0"),
			)
			.sort((a, b) => (sortedAt(a) - sortedAt(b)) * (newestFirst ? -1 : 1))
			.map(strip);
		return json(paginate(list, url), 200, apiHeaders());
	}

	function endpointOf(method: string, url: URL): FakeEndpoint | null {
		const path = url.pathname;
		if (method === "POST" && path === "/oauth/token") return "token";
		if (method === "POST" && path === "/oauth/revoke") return "revoke";
		if (method === "GET" && path === "/api/v3/athlete/clubs") return "clubs";
		if (method === "GET" && path === "/api/v3/athlete/activities")
			return "activities";
		if (method === "GET" && /^\/api\/v3\/activities\/\d+$/.test(path))
			return "activity";
		return null;
	}

	const spy: MockInstance<typeof fetch> = vi
		.spyOn(globalThis, "fetch")
		.mockImplementation(async (input, init) => {
			const request = new Request(input, init);
			const url = new URL(request.url);
			const held = /^\/teams\/([^/]+)\/held$/.exec(url.pathname);
			if (url.origin === GATEWAY_ORIGIN && held && request.method === "POST") {
				// A JSON number with the exact digits (feature 042 research R3).
				const { athleteId } = parseStravaJson(await request.text(), [
					"athleteId",
				]) as { athleteId: string };
				fake.gatewayCalls.push({
					team: held[1] ?? "",
					athleteId,
					auth: request.headers.get("Authorization"),
				});
				if (fake.gatewayDown) return new Response("down", { status: 503 });
				return json({
					held: fake.held.get(athleteId) ?? "none",
					rider: fake.riders.has(athleteId),
				});
			}
			const route = /^\/teams\/([^/]+)\/(report|list|counts)$/.exec(
				url.pathname,
			);
			if (url.origin === GATEWAY_ORIGIN && route && request.method === "POST") {
				// Feature 046 contracts/gateway.md: IDs as strings.
				const team = route[1] ?? "";
				const body = (await request.json()) as Record<string, unknown>;
				if (fake.gatewayDown) return new Response("down", { status: 503 });
				if (route[2] === "report") {
					fake.routing.reports.push({
						team,
						athleteId: body.athleteId as string,
						held: body.held as boolean,
					});
				} else if (route[2] === "list") {
					fake.routing.lists.push({
						team,
						athleteIds: body.athleteIds as string[],
					});
				} else {
					fake.routing.exchanges.push({ team, days: body.days as unknown[] });
					if (fake.routing.status === 200) {
						return Response.json({ days: fake.routing.counts });
					}
				}
				return fake.routing.status === 200
					? Response.json({})
					: new Response("no", { status: fake.routing.status });
			}
			const letGo = /^\/teams\/([^/]+)\/let-go$/.exec(url.pathname);
			if (url.origin === GATEWAY_ORIGIN && letGo && request.method === "POST") {
				const { athleteId } = parseStravaJson(await request.text(), [
					"athleteId",
				]) as { athleteId: string };
				fake.letGo.push(athleteId);
				if (fake.gatewayDown || fake.letGoFails) {
					return new Response("down", { status: 503 });
				}
				return json({ letGo: true });
			}
			if (url.origin !== "https://www.strava.com") {
				fake.unexpected.push(url.href);
				throw new Error(`Unexpected outbound fetch to ${url.href}`);
			}
			const endpoint = endpointOf(request.method, url);
			if (!endpoint) {
				fake.unexpected.push(`${request.method} ${url.href}`);
				throw new Error(`Unknown Strava endpoint ${request.method} ${url}`);
			}
			const body = request.method === "POST" ? await request.text() : "";
			const form = new URLSearchParams(body);
			fake.calls.push({
				endpoint,
				method: request.method,
				url,
				headers: request.headers,
				form,
			});

			const override = overrides.get(endpoint)?.shift();
			if (override === "network")
				throw new TypeError("Network connection lost");
			if (override) {
				return json({ message: "Synthetic failure" }, override.status, {
					...(endpoint === "token" || endpoint === "revoke"
						? {}
						: apiHeaders()),
					...override.headers,
				});
			}

			if (endpoint === "token") return token(form);
			if (endpoint === "revoke") return revoke(request.headers, form);
			return api(endpoint, url, request.headers);
		});

	return fake;
}
