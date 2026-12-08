import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { Card } from "@epicbagel/saas-kit/primitives/card";
import { ResourceCardFooter } from "@epicbagel/saas-kit/primitives/resource-card";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import type { HTMLAttributes, ReactNode } from "react";

export interface MemoryCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The memory itself: the standing rule or preference, in the words it was saved in. */
  text: ReactNode;
  /** Where it came from, as the host words it ("From the kickoff call notes"). A small muted line under the text. */
  source?: ReactNode;
  /**
   * What kind of memory it is and whose, a small badge each, in order: its
   * category, who it applies to ("Only me", "Shared", or a client's name),
   * how it was saved. The host owns every word.
   */
  badges?: readonly ReactNode[];
  /** After the badges, on their line, such as a link to the conversation it was learned in. */
  link?: ReactNode;
  /**
   * The memory's own controls, in the card's footer at its end, such as
   * Delete and Edit. Left out, the card has no footer: a memory to read,
   * as on a page that only shows them.
   */
  actions?: ReactNode;
}

/**
 * One memory an agent carries between searches, as a card: its words, where
 * they came from, and small badges saying what it is and whose, with the
 * host's controls in the footer. It holds no state and saves nothing: the
 * host owns the record, the wording of every badge, and what Edit and
 * Delete do. The root is the kit Card and keeps the kit's own
 * `data-slot="card"`, which theme stylesheets select on; it is marked
 * `data-memory-card` to tell it from any other card.
 */
export function MemoryCard({ text, source, badges = [], link, actions, ...props }: MemoryCardProps) {
  const marked = badges.length > 0 || (link != null && link !== false);
  return (
    <Card data-memory-card="" width="full" {...props}>
      <Stack gap="xs" padding="compact">
        <Text variant="small">{text}</Text>
        {source != null && source !== false ? <Text variant="micro" tone="muted">{source}</Text> : null}
        {marked ? (
          <Stack data-slot="memory-card-badges" direction="horizontal" gap="xs" align="center" wrap>
            {badges.map((badge, index) => <Badge key={index} variant="neutral" size="micro">{badge}</Badge>)}
            {link}
          </Stack>
        ) : null}
      </Stack>
      {actions != null && actions !== false ? <ResourceCardFooter>{actions}</ResourceCardFooter> : null}
    </Card>
  );
}
