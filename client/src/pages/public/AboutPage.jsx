import { HeartHandshake, Users, Zap, Award } from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="bg-white">
      {/* Hero */}
      <div className="bg-primary py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">About HunarHub</h2>
          <p className="mt-6 text-lg leading-8 text-indigo-100 max-w-2xl mx-auto">
            We are on a mission to empower local micro-entrepreneurs by bridging the gap between traditional craftsmanship and the digital world.
          </p>
        </div>
      </div>

      {/* Values */}
      <div className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl lg:text-center">
            <h2 className="text-base font-semibold leading-7 text-primary">Our Values</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Everything we do is driven by purpose</p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-4">
              
              <div className="flex flex-col items-center text-center">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-lg bg-indigo-50">
                  <HeartHandshake className="h-8 w-8 text-primary" />
                </div>
                <dt className="text-xl font-semibold leading-7 text-gray-900">Support Local</dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-600">
                  <p className="flex-auto">By shopping here, you keep your money within the community and support families directly.</p>
                </dd>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-lg bg-emerald-50">
                  <Award className="h-8 w-8 text-secondary" />
                </div>
                <dt className="text-xl font-semibold leading-7 text-gray-900">Authentic Quality</dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-600">
                  <p className="flex-auto">Experience the unparalleled quality of handcrafted goods and dedicated personal services.</p>
                </dd>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-lg bg-blue-50">
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
                <dt className="text-xl font-semibold leading-7 text-gray-900">Community First</dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-600">
                  <p className="flex-auto">We build a platform that fosters connection and mutual growth over mere transactions.</p>
                </dd>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-lg bg-yellow-50">
                  <Zap className="h-8 w-8 text-yellow-600" />
                </div>
                <dt className="text-xl font-semibold leading-7 text-gray-900">Empowerment</dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-600">
                  <p className="flex-auto">Providing the tools and visibility needed for small businesses to thrive in a digital era.</p>
                </dd>
              </div>

            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
