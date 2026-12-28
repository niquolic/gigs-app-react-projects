/** Questions and their answers, all readable at once. */
export default function Questions({ items }: { items: readonly { question: string; answer: string }[] }) {
  return (
    <dl className="grid gap-x-12 gap-y-8 md:grid-cols-2">
      {items.map(({ question, answer }) => <div key={question}><dt className="text-lg font-bold leading-snug">{question}</dt><dd className="mt-2 leading-relaxed">{answer}</dd></div>)}
    </dl>
  );
}
