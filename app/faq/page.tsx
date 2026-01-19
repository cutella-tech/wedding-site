import Footer from "../components/Footer";

const faqs = [
  {
    question: "What is the dress code?",
    answer: "Cocktail attire. We encourage you to dress comfortably and celebrate with us!",
  },
  {
    question: "Are kids welcome?",
    answer: "Yes! Children are welcome at our celebration. We'll have a kids' corner with activities.",
  },
  {
    question: "Can I bring a plus one?",
    answer: "Please check your invitation for details. We've tried to accommodate as many guests as possible while keeping our celebration intimate.",
  },
  {
    question: "Is there parking available?",
    answer: "Yes, free parking will be available at all venues. More details will be shared closer to the wedding date.",
  },
  {
    question: "What if I have dietary restrictions?",
    answer: "Please let us know on your RSVP form. We'll be happy to accommodate dietary needs and restrictions.",
  },
  {
    question: "When is the RSVP deadline?",
    answer: "Please RSVP by June 1, 2027. This helps us finalize catering and arrangements.",
  },
];

export default function FAQ() {
  return (
    <div className="flex flex-col min-h-screen">
      
      <main className="flex-grow">
        <div className="bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <h1 className="text-4xl sm:text-5xl font-light text-gray-900 mb-12 text-center">
              FAQs
            </h1>
            
            <div className="space-y-6">
              {faqs.map((faq, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {faq.question}
                  </h3>
                  <p className="text-gray-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
