// The inline runs of an answer as elements: bold, italic, code and links, shared by the blocks that hold text
// (paragraphs, lists, table cells), with the caret that follows the last run while the answer streams. A link
// labelled with its address carries dir="ltr", which also isolates it, so an address reads host first in a Hebrew
// answer and a U+202E that the answer writes before it leaves the address in its written order. Its segments in
// another script are drawn in a <bdi>, which isolates them with no invisible character in the text a visitor copies.
// So are the phone numbers and the amounts written with spaces that numberOrder.ts finds in the runs.
// Emphasised words that hold Arabic letters are marked, so the styles draw them upright and heavier.
// An address may break after each slash of its path, where Chrome cut it inside a word, as in "tensor" and "pass".

import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { onSite } from './answerInline.ts';
import type { InlineRun } from './answerInline.ts';
import { hasArabicLetters } from './arabicLetters.ts';
import { numbersApart } from './numberOrder.ts';
import { runsText } from './textDirection.ts';

const WHOLE_ADDRESS = /^https?:\/\/\S+$/i;
// An address cut after each slash of its path, the two slashes of its scheme kept with its host.
const ADDRESS_PARTS = /^https?:\/\/[^/]*\/?|[^/]*\/|[^/]+$/gi;

// The text of an address with a <wbr> after each slash: a place to break that adds no character to a copied address.
function AddressText({ text }: { text: string }) {
  const parts = text.match(ADDRESS_PARTS) ?? [text];
  return <>{parts.map((part, index) => <Fragment key={index}>{index > 0 ? <wbr /> : null}{part}</Fragment>)}</>;
}

// The words of a link. An answer may label a link with its whole address, which breaks as a bare one does.
function LinkRuns({ runs, address }: { runs: InlineRun[]; address: boolean }) {
  return (
    <>
      {runs.map((run, index) => (
        run.kind === 'text' && !run.isolated && (address || WHOLE_ADDRESS.test(run.text))
          ? <AddressText key={index} text={run.text} />
          : <Run key={index} run={run} />
      ))}
    </>
  );
}

function Run({ run }: { run: InlineRun }) {
  switch (run.kind) {
    case 'strong':
      return <strong><RunList runs={run.runs} /></strong>;
    case 'em':
      return (
        <em data-arabic={hasArabicLetters(runsText(run.runs)) || undefined}>
          <RunList runs={run.runs} />
        </em>
      );
    case 'code':
      return <code>{run.text}</code>;
    case 'link': {
      const external = !onSite(run.href);
      return (
        <a
          href={run.href}
          dir={run.address ? 'ltr' : undefined}
          target={external ? '_blank' : undefined}
          rel={external ? 'noreferrer' : undefined}
        >
          <LinkRuns runs={run.runs} address={run.address === true} />
        </a>
      );
    }
    default:
      return run.isolated ? <bdi>{run.text}</bdi> : <>{run.text}</>;
  }
}

function RunList({ runs }: { runs: InlineRun[] }) {
  return <>{runs.map((run, index) => <Run key={index} run={run} />)}</>;
}

export function Runs({ runs, caret }: { runs: InlineRun[]; caret: ReactNode }) {
  return <><RunList runs={numbersApart(runs)} />{caret}</>;
}
