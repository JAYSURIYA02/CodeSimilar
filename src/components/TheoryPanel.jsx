import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const items = [
  {
    title: 'What is a Multi-Tape Turing Machine?',
    body: 'A k-tape TM has k independent tapes and heads. In one transition it reads k symbols, writes k symbols, and moves each head independently. It is equivalent in power to a single-tape TM but often more efficient.',
  },
  {
    title: 'Why cannot a DFA detect plagiarism?',
    body: 'A DFA has finite memory and can only accept or reject. It cannot store arbitrary-length identifier maps or compute numeric similarity functions over full program structures.',
  },
  {
    title: 'Why cannot a PDA detect plagiarism?',
    body: 'A PDA has one stack and cannot perform robust two-stream synchronized comparison with editable work tapes and output scoring memory, which this detector requires.',
  },
  {
    title: "What is Church's Thesis?",
    body: 'Church-Turing Thesis states that every effectively computable algorithm can be represented by a Turing Machine. This plagiarism detector algorithm is therefore TM-computable.',
  },
  {
    title: 'What is an Instantaneous Description?',
    body: 'An instantaneous description captures the current state, tape contents, and head positions at one moment. Every entry in Configuration History is an ID snapshot.',
  },
  {
    title: 'Why is perfect plagiarism detection undecidable?',
    body: 'Perfect detection requires deciding semantic equivalence of arbitrary programs, reducible from HALT. Since HALT is undecidable, exact plagiarism detection is undecidable too.',
  },
  {
    title: 'How does this relate to real tools?',
    body: 'MOSS, JPlag, and Turnitin also use approximation strategies. They evaluate lexical and structural similarity because exact semantic equivalence is undecidable in general.',
  },
]

export default function TheoryPanel() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section className="rounded-3xl border border-zinc-800 bg-[#111111] p-5">
      <h3 className="mb-3 text-xl font-semibold text-zinc-100">Theory Panel</h3>
      <div className="space-y-2">
        {items.map((item, index) => {
          const open = index === openIndex
          return (
            <article key={item.title} className="rounded-xl border border-zinc-800 bg-zinc-950/60">
              <button
                type="button"
                onClick={() => setOpenIndex(open ? -1 : index)}
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
              >
                <span className="text-sm font-medium text-zinc-200">{index + 1}. {item.title}</span>
                <ChevronDown size={16} className={`text-zinc-400 transition ${open ? 'rotate-180' : ''}`} />
              </button>
              {open && <p className="border-t border-zinc-800 px-4 py-3 text-sm text-zinc-300">{item.body}</p>}
            </article>
          )
        })}
      </div>
    </section>
  )
}
