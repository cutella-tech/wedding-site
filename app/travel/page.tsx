import Footer from "../components/Footer";

export default function Travel() {
  return (
    <div className="flex flex-col min-h-screen">
      
      <main className="flex-grow">
        <div className="bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <h1 className="text-4xl sm:text-5xl font-light text-gray-900 mb-12 text-center">
              Travel
            </h1>
            
            <div className="space-y-12">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Accommodations</h2>
                <div className="bg-gray-50 rounded-lg p-6 mb-6">
                  <h3 className="text-xl font-medium text-gray-900 mb-2">Hotel recommendations coming soon</h3>
                  <p className="text-gray-600">
                    We will provide hotel recommendations and room block information in the coming months.
                  </p>
                </div>
              </div>
              
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Transportation</h2>
                <div className="bg-gray-50 rounded-lg p-6">
                  <p className="text-gray-600">
                    Information about transportation options, including airport shuttles and local transportation, will be provided closer to the wedding date.
                  </p>
                </div>
              </div>
              
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Getting Around</h2>
                <div className="bg-gray-50 rounded-lg p-6">
                  <p className="text-gray-600">
                    Details about local transportation, rideshare options, and parking will be updated as we finalize venue locations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
