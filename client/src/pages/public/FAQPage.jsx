import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const faqs = [
  {
    question: "How do I join as an Entrepreneur?",
    answer: "Simply click 'Sign up', select the 'Entrepreneur' role, and fill out your profile details. Once you submit, our team will review your application within 24-48 hours."
  },
  {
    question: "Is there a fee to sell on HunarHub?",
    answer: "We charge a minimal 5% platform fee on successful transactions to keep the servers running and marketing going. Listing products is completely free."
  },
  {
    question: "How do I book a service?",
    answer: "Navigate to an entrepreneur's profile, click on their services tab, select the desired service, and choose an available date. The entrepreneur will confirm your request."
  },
  {
    question: "What payment methods are supported?",
    answer: "Currently we support Cash on Delivery (COD) for local orders. We are actively working on integrating Stripe for online credit/debit card payments."
  },
  {
    question: "How do I contact a seller?",
    answer: "Once you place an order or book a service, you will be provided with the entrepreneur's direct contact information on your Dashboard."
  }
];

const FAQPage = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="bg-white py-24 sm:py-32 min-h-screen">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-4xl divide-y divide-gray-900/10">
          <h2 className="text-3xl font-bold leading-10 tracking-tight text-gray-900">Frequently asked questions</h2>
          <dl className="mt-10 space-y-6 divide-y divide-gray-900/10">
            {faqs.map((faq, index) => (
              <div key={index} className="pt-6">
                <dt>
                  <button
                    onClick={() => toggleFaq(index)}
                    className="flex w-full items-start justify-between text-left text-gray-900 focus:outline-none"
                  >
                    <span className="text-base font-semibold leading-7">{faq.question}</span>
                    <span className="ml-6 flex h-7 items-center text-primary">
                      {openIndex === index ? <ChevronUp className="h-6 w-6" /> : <ChevronDown className="h-6 w-6" />}
                    </span>
                  </button>
                </dt>
                {openIndex === index && (
                  <dd className="mt-4 pr-12">
                    <p className="text-base leading-7 text-gray-600">{faq.answer}</p>
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
};

export default FAQPage;
