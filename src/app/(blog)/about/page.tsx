import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About',
  description: 'The story behind The Curator.',
}

export default function AboutPage() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="mb-12">
        <p className="text-xs uppercase tracking-widest text-[#797b7b] mb-3">About</p>
        <h1
          className="font-serif text-[2.8rem] leading-[1.1] text-[#0e0e0e] mb-6"
          style={{ letterSpacing: '-0.02em' }}
        >
          The Curator
        </h1>
        <p className="text-[#5d5f60] text-base leading-relaxed">
          Curation is the new creation.
        </p>
      </div>

      <div className="prose-editorial space-y-8">
        <section>
          <h2>Our Mission</h2>
          <p>
            We believe the most valuable thing in an age of abundance is discernment.
            The Curator exists to apply rigorous editorial judgment to ideas worth preserving —
            at the intersection of design, technology, architecture, and culture.
          </p>
        </section>

        <section>
          <h2>Our Story</h2>
          <p>
            What began in 2021 as a private newsletter between a small group of designers
            and writers has grown into a focused publication read by practitioners who think deeply
            about how the digital and physical worlds inform each other.
          </p>
        </section>

        <section>
          <h2>The Core Pillars</h2>
          <div className="space-y-4 mt-4">
            {[
              {
                title: 'Radical Clarity',
                desc: 'We write to be understood, not to impress. Every piece is edited until the thought is as clear as possible.',
              },
              {
                title: 'Timeless Tone',
                desc: 'We avoid the ephemeral and the viral. Our goal is to write pieces that are as relevant in five years as they are today.',
              },
              {
                title: 'Human Perspective',
                desc: 'Behind every trend, tool, and technology is a human question. We always come back to that.',
              },
            ].map(({ title, desc }) => (
              <div key={title} className="pl-4 border-l-2 border-[#b1b2b2]/30">
                <p className="font-medium text-[#0e0e0e] text-sm">{title}</p>
                <p className="text-sm text-[#5d5f60] mt-1">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
