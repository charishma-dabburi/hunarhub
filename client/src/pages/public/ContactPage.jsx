import { useState } from 'react';
import axios from 'axios';
import { Mail, Phone, MapPin, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

const ContactPage = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMsg('');
    try {
      await axios.post('/api/contact', {
        name: `${firstName} ${lastName}`.trim(),
        email,
        subject: 'Contact form submission',
        message
      });
      setStatus('sent');
      setFirstName('');
      setLastName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.response?.data?.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="bg-gray-50 dark:bg-[#050816] py-16 sm:py-24 h-full min-h-screen transition-colors">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">Contact Sales & Support</h2>
          <p className="mt-2 text-lg leading-8 text-gray-600 dark:text-gray-400">
            Have questions about joining as an entrepreneur or an order you placed? We are here to help.
          </p>
        </div>
        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-10 sm:mt-20 lg:grid-cols-3">
          
          <div className="flex flex-col gap-6 lg:col-span-1 bg-white dark:bg-[#1E293B] p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-white/[0.08]">
            <div className="flex gap-x-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 dark:bg-purple-500/10">
                <Mail className="h-6 w-6 text-primary dark:text-cyan-400" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold leading-7 text-gray-900 dark:text-white">Email Us</h3>
                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">support@hunarhub.com</p>
              </div>
            </div>
            <div className="flex gap-x-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 dark:bg-purple-500/10">
                <Phone className="h-6 w-6 text-primary dark:text-cyan-400" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold leading-7 text-gray-900 dark:text-white">Call Us</h3>
                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">+1 (555) 123-4567</p>
              </div>
            </div>
            <div className="flex gap-x-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 dark:bg-purple-500/10">
                <MapPin className="h-6 w-6 text-primary dark:text-cyan-400" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold leading-7 text-gray-900 dark:text-white">Headquarters</h3>
                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">123 Innovation Drive<br/>Tech City, TC 10010</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white dark:bg-[#1E293B] p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-white/[0.08]">
            {status === 'sent' ? (
              <div role="status" className="flex flex-col items-center justify-center text-center py-12">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mb-3" aria-hidden="true" />
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">Message sent!</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">We'll get back to you within 1-2 business days. Check your email for a confirmation.</p>
                <button
                  onClick={() => setStatus('idle')}
                  className="mt-6 text-xs font-extrabold text-purple-600 dark:text-cyan-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 rounded px-1"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {status === 'error' && (
                  <div role="alert" className="flex items-center gap-2 p-3 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 rounded-xl text-sm font-semibold">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" /> {errorMsg}
                  </div>
                )}
                <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="first-name" className="block text-sm font-semibold leading-6 text-gray-900 dark:text-gray-200">First name</label>
                    <div className="mt-2.5">
                      <input type="text" id="first-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 dark:text-white dark:bg-[#111827] shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-white/[0.08] placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="last-name" className="block text-sm font-semibold leading-6 text-gray-900 dark:text-gray-200">Last name</label>
                    <div className="mt-2.5">
                      <input type="text" id="last-name" value={lastName} onChange={(e) => setLastName(e.target.value)} className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 dark:text-white dark:bg-[#111827] shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-white/[0.08] placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6" />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="email" className="block text-sm font-semibold leading-6 text-gray-900 dark:text-gray-200">Email</label>
                    <div className="mt-2.5">
                      <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 dark:text-white dark:bg-[#111827] shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-white/[0.08] placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6" />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="message" className="block text-sm font-semibold leading-6 text-gray-900 dark:text-gray-200">Message</label>
                    <div className="mt-2.5">
                      <textarea id="message" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} required className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 dark:text-white dark:bg-[#111827] shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-white/[0.08] placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6"></textarea>
                    </div>
                  </div>
                </div>
                <div className="mt-8 flex justify-end">
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="flex items-center gap-2 rounded-md bg-primary px-3.5 py-2.5 text-center text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
                  >
                    {status === 'sending' && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                    {status === 'sending' ? 'Sending...' : 'Send message'}
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ContactPage;
