import Footer from "../components/Footer";

export default function Registry() {
  return (
    <div className="flex flex-col min-h-screen">
      
      <main className="flex-grow">
        <div className="bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <h1 className="text-4xl sm:text-5xl font-light text-gray-900 mb-6 text-center">
              Registry
            </h1>
            <p className="text-lg text-gray-600 text-center mb-12">
              Your presence at our wedding is the greatest gift of all.
            </p>
            
            <div className="bg-gray-50 rounded-lg p-8 text-center">
              <div className="text-2xl font-medium text-gray-900 mb-4">
                Registry coming soon
              </div>
              <p className="text-gray-600">
                We're currently building our registry. Check back soon for details on where we're registered.
              </p>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
