import Footer from "../components/Footer";

export default function WeddingParty() {
  return (
    <div className="flex flex-col min-h-screen">
      
      <main className="flex-grow">
        <div className="bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <h1 className="text-4xl sm:text-5xl font-light text-gray-900 mb-12 text-center">
              Wedding Party
            </h1>
            
            <div className="space-y-12">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
                  Bridesmaids
                </h2>
                <div className="bg-gray-50 rounded-lg p-8 text-center">
                  <p className="text-gray-600">
                    Meet the amazing women who will stand by our side. Details coming soon!
                  </p>
                </div>
              </div>
              
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
                  Groomsmen
                </h2>
                <div className="bg-gray-50 rounded-lg p-8 text-center">
                  <p className="text-gray-600">
                    Meet the wonderful men who will support Robert on our special day. Details coming soon!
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
