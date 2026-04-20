const typeStyles = {
  KEYWORD: 'bg-blue-600/20 text-blue-200 border-blue-500/60',
  IDENTIFIER: 'bg-orange-600/20 text-orange-200 border-orange-500/60',
  NUMBER: 'bg-green-600/20 text-green-200 border-green-500/60',
  OPERATOR: 'bg-zinc-700/50 text-zinc-200 border-zinc-500/70',
  DELIMITER: 'bg-zinc-800 text-zinc-300 border-zinc-600',
  STRING: 'bg-amber-600/20 text-amber-200 border-amber-500/60',
}

function TokenRow({ title, tokens }) {
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold text-zinc-200">{title}</h4>
      <div className="flex flex-wrap gap-2">
        {tokens.map((token, index) => (
          <div
            key={`${title}-${token.value}-${index}`}
            className={`rounded-md border px-2 py-1 ${typeStyles[token.type] || 'bg-zinc-900 text-zinc-200 border-zinc-700'}`}
            title={`Position ${token.position}`}
          >
            <p className="text-[10px] uppercase tracking-wide opacity-70">{token.type}</p>
            <p className="font-mono text-xs">{token.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function TokenStream({ tokensA, tokensB }) {
  if (!tokensA || !tokensB) {
    return null
  }

  return (
    <section className="space-y-4 rounded-3xl border border-zinc-800 bg-[#111111] p-5">
      <h3 className="text-xl font-semibold text-zinc-100">Token Stream</h3>
      <p className="text-sm text-zinc-400">
        Original: {tokensA.length} tokens | Submitted: {tokensB.length} tokens
      </p>
      <TokenRow title="Original tokens" tokens={tokensA} />
      <TokenRow title="Submitted tokens" tokens={tokensB} />
    </section>
  )
}
