"use client"
import { useEffect, useRef, useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { getMyProfile, updateProfile } from '@/actions/useractions'
import Field from '@/components/Field'
import Notice from '@/components/Notice'
import Signboard from '@/components/Signboard'
import { validateProfile } from '@/lib/validation.mjs'

// Validation returns one message at a time. Show it beside the field it is about.
const ERROR_FIELDS = [
  [/^display name/i, 'name'],
  [/username/i, 'username'],
  [/^profile picture/i, 'profilepic'],
  [/^cover picture/i, 'coverpic'],
  [/razorpay key id/i, 'razorpayid'],
  [/razorpay secret/i, 'razorpaysecret'],
]
const fieldFor = (message) => ERROR_FIELDS.find(([pattern]) => pattern.test(message))?.[1]

const isHttps = (url) => /^https:\/\/\S+\.\S+/.test(url.trim())

/** Picture links settle for a moment before the preview loads them. */
function useSettled(value, delay = 400) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return settled
}

function Heading() {
  return (
    <div>
      <h1 className="lettering text-4xl text-teal sm:text-5xl">Paint your board</h1>
      <p className="mt-3 max-w-sm text-lg">This board is the top of your page. It changes as you type.</p>
    </div>
  )
}

/** Stays in view beside the heading on large screens while the form scrolls under it. */
function BoardPreview({ form, onBroken }) {
  const profilepic = useSettled(form.profilepic)
  const coverpic = useSettled(form.coverpic)
  const creator = {
    name: form.name,
    username: form.username,
    profilepic: isHttps(profilepic) ? profilepic.trim() : '',
    coverpic: isHttps(coverpic) ? coverpic.trim() : '',
  }
  return (
    <div className="z-10 bg-wall lg:[@media(height>=44rem)]:sticky lg:top-16">
      <div className="wrap grid items-center gap-x-12 gap-y-6 py-8 lg:grid-cols-[2fr_5fr] lg:py-6">
        <Heading />
        <section aria-label="Preview of your board" className="max-sm:-mx-4">
          <Signboard
            creator={creator}
            onPortraitBroken={(src) => onBroken('profilepic', src)}
            onCoverBroken={(src) => onBroken('coverpic', src)}
          />
        </section>
      </div>
    </div>
  )
}

function ProfileForm({ profile }) {
  const { update } = useSession()
  const router = useRouter()
  // The server never sends the saved secret, only whether one exists.
  const [form, setForm] = useState({ ...profile, razorpaysecret: '' })
  const [status, setStatus] = useState('idle') // idle | saving | saved
  const [problem, setProblem] = useState('')
  const [broken, setBroken] = useState({})
  const formRef = useRef(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const showProblem = (message) => {
    setProblem(message)
    const field = fieldFor(message)
    if (field) formRef.current?.elements[field]?.focus()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setProblem('')

    const check = validateProfile(form)
    if (check.error) {
      showProblem(check.error)
      return
    }

    setStatus('saving')
    try {
      const result = await updateProfile(form)
      if (result.error) {
        setStatus('idle')
        showProblem(result.error)
        return
      }
      // Refresh the session so the account menu links to the new username.
      await update()
      setStatus('saved')
      setTimeout(() => router.push(`/${result.username}`), 1500)
    } catch (err) {
      console.error('Error updating profile:', err)
      setStatus('idle')
      showProblem('Something went wrong while saving. Please try again.')
    }
  }

  const wrongField = fieldFor(problem)
  const field = (id) => ({ id, value: form[id], onChange: handleChange, error: wrongField === id ? problem : undefined })
  const pictureHelp = (id, text) =>
    form[id] && broken[id] === form[id].trim() ? "This picture didn't load. Check that the link opens an image." : text

  return (
    <>
      <BoardPreview form={form} onBroken={(id, src) => setBroken((prev) => ({ ...prev, [id]: src }))} />

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="wrap pt-6 pb-14 lg:pt-10 lg:[&_.field]:scroll-mt-96">
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
          <fieldset className="min-w-0 space-y-5">
            <legend className="lettering mb-6 text-4xl text-teal">Your board</legend>
            <Field {...field('name')} label="Display name" autoComplete="name" help="The big lettering. 2 to 60 characters." />
            <Field
              {...field('username')}
              label="Username"
              prefix="/"
              autoCapitalize="none"
              spellCheck={false}
              help="The address of your page. Letters, numbers and underscores."
            />
            <Field
              {...field('profilepic')}
              label="Profile picture link"
              inputMode="url"
              placeholder="https://example.com/photo.jpg"
              help={pictureHelp('profilepic', 'Leave it empty to use your first letter.')}
            />
            <Field
              {...field('coverpic')}
              label="Cover picture link"
              inputMode="url"
              placeholder="https://example.com/cover.jpg"
              help={pictureHelp('coverpic', 'Leave it empty for painted glasses and rays.')}
            />
            <Field
              id="email"
              type="email"
              label="Email"
              value={form.email}
              readOnly
              help="Comes from the account you log in with, and can't be changed. It is never shown on your page."
            />
          </fieldset>

          <fieldset className="min-w-0 space-y-5">
            <legend className="lettering mb-6 text-4xl text-teal">Your cash box</legend>
            <p>
              Payments go to your own Razorpay account. Switch it to test mode, then create keys at{' '}
              <a href="https://dashboard.razorpay.com" target="_blank" rel="noreferrer" className="link">dashboard.razorpay.com</a>{' '}
              under Settings, API Keys. Without keys your page is visible but can&apos;t take payments.
            </p>
            <Field
              {...field('razorpayid')}
              label="Razorpay Key ID"
              autoComplete="off"
              spellCheck={false}
              placeholder="rzp_test_xxxxxxxxxxxx"
              help="Only test keys are accepted. They start with rzp_test_."
            />
            <Field
              {...field('razorpaysecret')}
              type="password"
              label="Razorpay Key Secret"
              autoComplete="off"
              placeholder={form.hasSecret ? 'Saved. Leave blank to keep it.' : ''}
              help="Stored encrypted. Nobody can read it back here, including you."
            />
          </fieldset>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5 border-t-2 border-teal pt-8">
          <button type="submit" disabled={status !== 'idle'} className="btn">
            {status === 'idle' ? 'Save your board' : status === 'saving' ? 'Saving…' : 'Saved'}
          </button>
          <p role="status" className="font-semibold">{status === 'saved' && 'Saved. Taking you to your page…'}</p>
          {problem && !wrongField && <Notice title="Not saved yet">{problem}</Notice>}
          <Link href={`/${profile.username}`} className="link inline-flex min-h-11 items-center lg:ml-auto">View your page</Link>
        </div>
      </form>
    </>
  )
}

export default function Dashboard() {
  const { status } = useSession()
  const router = useRouter()
  const [profile, setProfile] = useState(null)
  const [problem, setProblem] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/login')
    if (status !== 'authenticated') return

    let active = true
    getMyProfile()
      .then((result) => {
        if (!active) return
        if (result.error) setProblem(result.error)
        else setProfile(result.profile)
      })
      .catch(() => active && setProblem('Please refresh the page.'))
    return () => { active = false }
  }, [status, router])

  if (profile) return <ProfileForm profile={profile} />

  return (
    <div className="wrap space-y-8 py-8 lg:py-12">
      <Heading />
      {problem ? (
        <Notice title="Could not load your profile">{problem}</Notice>
      ) : (
        <p role="status" className="text-lg">Getting your board…</p>
      )}
    </div>
  )
}
