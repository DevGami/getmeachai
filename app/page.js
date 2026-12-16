import Link from "next/link";
import { LongPour } from "@/components/art/LongPour";
import Signboard from "@/components/Signboard";
import TryTheCarrier from "@/components/TryTheCarrier";

const steps = [
  {
    title: "Log in with Google or GitHub",
    text: "Your page is made the first time you log in, with a username taken from your email address. You can change it.",
  },
  {
    title: "Paint your board",
    text: "Add your name, a picture and a cover. The dashboard shows your board changing as you type.",
  },
  {
    title: "Connect Razorpay and share the link",
    text: "Save the test keys from your own Razorpay account. Anyone with your link can then pick their glasses and pay.",
  },
];

const exampleCreator = { name: "Meera Paints Walls", username: "meera", profilepic: "", coverpic: "" };

function Hero() {
  return (
    <section className="on-paint overflow-hidden bg-teal text-white">
      <div className="wrap relative flex flex-col md:min-h-[min(46rem,calc(100dvh-4rem))] md:justify-center">
        <div className="relative z-10 pt-10 md:max-w-[52%] md:py-14 lg:max-w-[60%]">
          <h1 className="lettering shaded text-[clamp(4.5rem,21vw,7rem)] md:text-[clamp(6.5rem,14.5vw,13rem)] leading-[0.94] whitespace-nowrap text-sun">
            Get Me <br />A Chai
          </h1>
          <p className="mt-8 max-w-xl text-xl leading-normal lg:mt-10">
            Make a page where people who like your work can buy you a chai. A glass is ₹10, and they can leave a message with it.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link href="/login" className="btn">Start your page</Link>
            <Link href="#how" className="link inline-flex min-h-11 items-center text-lg">See how it works</Link>
          </div>
          <p className="mt-6 max-w-xl">This is a demo on Razorpay test mode, so no real money moves.</p>
        </div>
        <LongPour className="-mt-4 ml-auto block w-[min(78vw,20rem)] md:absolute md:right-4 md:bottom-0 md:mt-0 md:h-auto md:max-h-[98%] md:w-[48%] lg:h-[98%] lg:w-auto" />
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />

      <section aria-labelledby="carrier-heading" className="bg-sun">
        <div className="wrap grid items-center gap-x-16 gap-y-10 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <h2 id="carrier-heading" className="lettering text-[clamp(2.5rem,5vw,4.25rem)]">Pay by the glass</h2>
            <p className="mt-6 max-w-md text-lg">
              Supporters don&apos;t start with an empty amount box. They get a carrier with ten glasses, and fill as many as
              they like. Try it.
            </p>
            <p className="mt-4 max-w-md text-lg">
              They can also type any whole amount from ₹1 to ₹1,00,000. Their name, message and glasses then go on your tab,
              largest first.
            </p>
          </div>
          <TryTheCarrier />
        </div>
      </section>

      <section id="how" aria-labelledby="how-heading" className="py-16 lg:py-24">
        <div className="wrap">
          <h2 id="how-heading" className="lettering text-[clamp(2.5rem,5vw,4.25rem)] text-teal">How to open your stall</h2>
          <ol className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-3">
            {steps.map(({ title, text }, i) => (
              <li key={title}>
                <span aria-hidden="true" className="lettering text-7xl text-pink">{i + 1}</span>
                <h3 className="mt-4 text-xl leading-snug font-extrabold">{title}</h3>
                <p className="mt-2">{text}</p>
              </li>
            ))}
          </ol>
        </div>
        <figure className="wrap mt-16 max-sm:px-0">
          <Signboard creator={exampleCreator} />
          <figcaption className="mt-4 px-4 sm:px-0">
            An example board. Without a cover picture you get painted glasses and rays.
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="demo-heading" className="on-paint bg-pink text-white">
        <div className="wrap grid items-end gap-x-16 gap-y-8 py-16 lg:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <h2 id="demo-heading" className="lettering text-[clamp(2.25rem,4vw,3.5rem)] text-sun">No real money here</h2>
            <p className="mt-5 text-lg">
              This is a portfolio project. It only accepts Razorpay test keys and test cards. The payment window, the signature
              check and the tab all work the way they would with real money.
            </p>
          </div>
          <Link href="/about" className="link inline-flex min-h-11 items-center text-lg">Read what happens to a payment</Link>
        </div>
      </section>
    </>
  );
}
