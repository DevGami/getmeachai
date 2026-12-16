import Link from 'next/link'
import { GlassIcon } from '@/components/art/Glass'

export const metadata = {
  title: 'About',
  description: 'What Get Me A Chai does, where a payment goes, and what the site stores.',
}

const journey = [
  { title: 'You pick the glasses', text: 'Choose an amount, then add your name and a message.' },
  { title: 'Razorpay takes the payment', text: 'It opens in its own window. This site never sees your card.' },
  { title: 'The server checks it', text: 'Razorpay signs each payment. Only a correct signature counts as paid.' },
  { title: 'It goes on the tab', text: "The creator's total goes up, and the ten largest payments are listed by name." },
]

const answers = [
  {
    question: 'Who is it for?',
    answer: 'Anyone who makes things and wants a simple link for small thank-you payments: writers, musicians, open-source maintainers, street painters.',
  },
  {
    question: 'Where does the money go?',
    answer: "To the creator's own Razorpay account. Each creator connects theirs, and this site never holds a balance or takes a cut.",
  },
  {
    question: 'Is the money real?',
    answer: 'No. This is a demo, and it refuses any Razorpay key that is not a test key. Pay with a Razorpay test card, not your own.',
  },
  {
    question: 'What can other people see?',
    answer: "A creator's name, username, pictures, total and largest payments, with the name and message each supporter typed. Email addresses and keys are never shown.",
  },
  {
    question: 'What is stored?',
    answer: 'For creators: name, email, username, picture links and Razorpay test keys, with the secret encrypted. For payments: the name, message, amount and order number.',
  },
]

export default function About() {
  return (
    <>
      <section className="on-paint bg-teal text-white">
        <div className="wrap py-14 lg:py-20">
          <h1 className="lettering shaded text-[clamp(3rem,8vw,6.5rem)] text-sun">About the stall</h1>
          <p className="mt-7 max-w-2xl text-xl leading-normal">
            Get Me A Chai gives a creator one page with one job: letting people who like their work buy them a chai.
          </p>
        </div>
      </section>

      <section aria-labelledby="journey-heading" className="bg-sun">
        <div className="wrap py-14 lg:py-20">
          <h2 id="journey-heading" className="lettering text-[clamp(2.25rem,4vw,3.5rem)]">What happens to a payment</h2>
          <ol className="mt-10 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {journey.map(({ title, text }, i) => (
              <li key={title} className="flex gap-5 lg:block">
                <GlassIcon level={(i + 1) / journey.length} className="h-24 shrink-0" />
                <div>
                  <h3 className="text-xl leading-snug font-extrabold lg:mt-5">{title}</h3>
                  <p className="mt-1.5">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-label="Questions" className="wrap py-14 lg:py-20">
        <dl>
          {answers.map(({ question, answer }) => (
            <div key={question} className="grid gap-x-12 gap-y-2 border-t-2 border-teal py-7 md:grid-cols-[2fr_3fr]">
              <dt className="lettering text-2xl text-teal sm:text-3xl">{question}</dt>
              <dd className="max-w-2xl text-lg">{answer}</dd>
            </div>
          ))}
        </dl>
        <Link href="/login" className="btn mt-6">Start your page</Link>
      </section>
    </>
  )
}
