/**
 * When something in a search happened, as the host has it: an ISO 8601
 * timestamp, milliseconds since the epoch, or a Date.
 */
export type ClientSearchThreadTime = string | number | Date;

/** What the thread needs of one turn of the conversation. */
export interface ClientSearchThreadTurn {
  /** Tells the turn from the others: a version of the brief names the turn that wrote it by this. */
  id: string;
  /** When it was said. */
  createdAt: ClientSearchThreadTime;
}

/** What the thread needs of one version of the brief. */
export interface ClientSearchThreadBriefVersion {
  /** The version's number. The highest is the brief in force now. */
  revision: number;
  /** The `id` of the turn that wrote it, or none when no turn did. */
  replyTurnId?: string | null;
  /** When it was written, which places a version no turn wrote. */
  createdAt: ClientSearchThreadTime;
}

/** What the thread needs of one delivery of people. */
export interface ClientSearchThreadDelivery {
  /** When the people were delivered. */
  deliveredAt: ClientSearchThreadTime;
}

/** What the thread needs of one blocker: a run that stopped on a requirement nobody met. */
export interface ClientSearchThreadBlocker {
  /** When the run reported it. */
  reportedAt: ClientSearchThreadTime;
}

/**
 * One thing in a search's conversation, in the order it happened: a turn, a
 * version of the brief (`current` on the one in force now), a delivery of
 * people, or a blocker (a run that stopped and waits on the reader). Each
 * carries the host's own record, as it was given.
 */
export type ClientSearchThreadItem<
  TTurn = ClientSearchThreadTurn,
  TBriefVersion = ClientSearchThreadBriefVersion,
  TDelivery = ClientSearchThreadDelivery,
  TBlocker = ClientSearchThreadBlocker,
> =
  | { kind: "turn"; turn: TTurn }
  | { kind: "brief"; version: TBriefVersion; current: boolean }
  | { kind: "delivery"; delivery: TDelivery }
  | { kind: "blocker"; blocker: TBlocker };

/**
 * The parts of a search `clientSearchThread` puts in order. A part left out
 * has no type of its own, so the thread fits whatever a view expects there.
 */
export interface ClientSearchThreadInput<
  TTurn extends ClientSearchThreadTurn,
  TBriefVersion extends ClientSearchThreadBriefVersion = never,
  TDelivery extends ClientSearchThreadDelivery = never,
  TBlocker extends ClientSearchThreadBlocker = never,
> {
  /** The turns of the conversation, oldest first. */
  turns: readonly TTurn[];
  /** Each version of the brief, oldest first. */
  briefVersions?: readonly TBriefVersion[] | null;
  /** Each delivery of people, oldest first. */
  deliveries?: readonly TDelivery[] | null;
  /** Each blocker a run reported, oldest first. */
  blockers?: readonly TBlocker[] | null;
}

/** A time as a number to order by. One that can't be read comes last. */
function timeValue(time: ClientSearchThreadTime): number {
  const value = time instanceof Date ? time.getTime() : typeof time === "number" ? time : Date.parse(time);
  return Number.isNaN(value) ? Number.POSITIVE_INFINITY : value;
}

/**
 * A search as one conversation: each turn, each version of the brief under
 * the turn that wrote it, each delivery of people where it landed, and each
 * blocker where its run reported it.
 *
 * Everything is ordered by time. At the same instant a turn comes first, then
 * a version of the brief, then a delivery, then a blocker; within each kind the order given
 * holds, so turns the host already has in order stay in it. A version of the
 * brief that names its turn (`replyTurnId`) sits straight under that turn,
 * whatever its own time, and several written by one turn keep the order
 * given. A version that names no turn, or one the search doesn't hold, takes
 * its own place by time. The version with the highest `revision` is marked
 * `current`. A time that can't be read puts its item last.
 *
 * The host's records pass through untouched, so a thread item holds whatever
 * it was given: map them to what a view shows before or after. It reads
 * nothing but the fields named here and changes none of its input, so it can
 * run on a server.
 */
export function clientSearchThread<
  TTurn extends ClientSearchThreadTurn,
  TBriefVersion extends ClientSearchThreadBriefVersion = never,
  TDelivery extends ClientSearchThreadDelivery = never,
  TBlocker extends ClientSearchThreadBlocker = never,
>(
  search: ClientSearchThreadInput<TTurn, TBriefVersion, TDelivery, TBlocker>,
): ClientSearchThreadItem<TTurn, TBriefVersion, TDelivery, TBlocker>[] {
  type Item = ClientSearchThreadItem<TTurn, TBriefVersion, TDelivery, TBlocker>;
  const turns = search.turns;
  const versions = search.briefVersions ?? [];
  const deliveries = search.deliveries ?? [];
  const blockers = search.blockers ?? [];

  const latest = versions.reduce((highest, version) => (version.revision > highest ? version.revision : highest), -Infinity);
  const brief = (version: TBriefVersion): Item => ({ kind: "brief", version, current: version.revision === latest });

  const turnIds = new Set(turns.map((turn) => turn.id));
  const written = new Map<string, TBriefVersion[]>();
  const timed: { at: number; rank: number; item: Item }[] = [];

  for (const turn of turns) timed.push({ at: timeValue(turn.createdAt), rank: 0, item: { kind: "turn", turn } });
  for (const version of versions) {
    const turnId = version.replyTurnId;
    if (turnId != null && turnIds.has(turnId)) {
      written.set(turnId, [...(written.get(turnId) ?? []), version]);
    } else {
      timed.push({ at: timeValue(version.createdAt), rank: 1, item: brief(version) });
    }
  }
  for (const delivery of deliveries) {
    timed.push({ at: timeValue(delivery.deliveredAt), rank: 2, item: { kind: "delivery", delivery } });
  }
  for (const blocker of blockers) {
    timed.push({ at: timeValue(blocker.reportedAt), rank: 3, item: { kind: "blocker", blocker } });
  }

  // The sort is stable, so within one instant and one kind the order given holds.
  timed.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a.rank - b.rank));
  // Two turns under one id would each claim its versions: the first has them.
  const placed = new Set<string>();
  return timed.flatMap(({ item }) => {
    if (item.kind !== "turn" || placed.has(item.turn.id)) return [item];
    placed.add(item.turn.id);
    return [item, ...(written.get(item.turn.id) ?? []).map(brief)];
  });
}
