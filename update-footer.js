const fs = require('fs');
let html = fs.readFileSync('public/index.html', 'utf8');

// Update footer with correct names
const footerRegex = /<footer[^>]*>.*<p[^>]*>For all the days.*?<\/p>.*?<\/footer>/is;
const footerReplacement = '<footer><div className=\"bg-gray-50 border-t border-gray-200 mt-auto text-center py-8 sm:py-12\"><div className=\"max-w-6xl mx-auto px-4 sm:px-6 lg:px-8\"><p className=\"text-lg font-medium text-gray-900 mb-4\">For all the days along the way</p><div className=\"flex justify-center space-x-6 text-sm text-gray-600 mb-6\"><a href=\"/faq\" className=\"hover:text-gray-900 transition-colors\">Guest FAQs</a><a href=\"/contact\" className=\"hover:text-gray-900 transition-colors\">Contact</a></div><p className=\"text-xs text-gray-400\">© ' + new Date().getFullYear() + ' Marta & Robert. All rights reserved.</p></div></footer>';

html = html.replace(footerRegex, footerReplacement);

fs.writeFileSync('public/index.html', html, 'utf8');
console.log('✅ Footer updated with Marta & Robert branding!');
