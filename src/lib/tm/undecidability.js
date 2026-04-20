/**
 * UNDECIDABILITY PROOF GENERATOR (Unit 6 - Halting Problem Reduction)
 *
 * Theory concept:
 * Perfect plagiarism detection is equivalent to full semantic equivalence.
 * Semantic equivalence is undecidable by reduction from HALT.
 *
 * Formal definition used:
 * PLAG = { (P1, P2) | P1 and P2 compute the same partial function }
 *
 * Mapping to constructive proof steps:
 * 1. Define PLAG as a decision problem.
 * 2. Assume a decider M_PLAG exists.
 * 3. Reduce HALT to PLAG via program construction.
 * 4. Contradict undecidability of HALT.
 * 5. Conclude exact plagiarism detection is undecidable.
 * 6. Position this project as a decidable syntactic approximation.
 */

export function generateUndecidabilityProof(scoreResult) {
  const score = scoreResult?.overallScore ?? 0
  const verdict = scoreResult?.verdict ?? 'UNKNOWN'

  const proofSteps = [
    {
      step: 1,
      claim: 'Define the perfect plagiarism language PLAG',
      explanation:
        'Let PLAG contain pairs of programs that compute the same function for all inputs. This is semantic equivalence, not text similarity.',
      formal: 'PLAG = { (P1, P2) | for all x, P1(x) and P2(x) produce the same behavior }',
    },
    {
      step: 2,
      claim: 'Assume PLAG is decidable',
      explanation:
        'Suppose a Turing Machine M_PLAG always halts and answers correctly whether two programs are semantically equivalent.',
      formal: 'Assume exists M_PLAG that decides PLAG.',
    },
    {
      step: 3,
      claim: 'Use PLAG to solve HALT',
      explanation:
        'Given machine T and input w, build P1 that runs T(w); if T halts then output 0 forever-compatible value. Build P2 that always outputs 0. P1 and P2 are equivalent exactly when T halts on w.',
      formal:
        'Reduce HALT(T, w) to PLAG(P1, P2) where P1 simulates T(w) before output 0 and P2 outputs 0 directly.',
    },
    {
      step: 4,
      claim: 'Contradiction with known theorem',
      explanation:
        'If M_PLAG existed, HALT would be decidable by a many-one reduction, but HALT is proven undecidable.',
      formal: 'HALT <=m PLAG and HALT undecidable => PLAG undecidable.',
    },
    {
      step: 5,
      claim: 'Conclude perfect plagiarism detection is undecidable',
      explanation:
        'No algorithm can perfectly decide semantic plagiarism for all possible programs.',
      formal: 'PLAG is undecidable.',
    },
    {
      step: 6,
      claim: 'Interpret this simulator',
      explanation:
        `Our TM returns ${score}% (${verdict}) using token and structure-based evidence. This is a computable approximation, not complete semantic equivalence.`,
      formal: 'This TM computes a decidable scoring function f(P1, P2) in Z, not the undecidable PLAG predicate.',
    },
  ]

  return {
    proofSteps,
    whatOurTMDoes:
      'Computes lexical and structural similarity metrics over tokenized and normalized representations, yielding an integer score and categorical verdict.',
    whatIsUndecidable:
      'Deciding exact semantic equivalence for arbitrary pairs of programs, including all possible control-flow and halting behaviors.',
    reductionSketch:
      'Assume perfect PLAG decider. Construct paired programs from a HALT instance so semantic equivalence of the pair reveals whether T halts on w. This decides HALT, contradiction.',
  }
}
