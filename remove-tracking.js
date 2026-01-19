const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');

// Remove Zola privacy center script
html = html.replace(/<script async="" src="https:\/\/www\.zola\.com\/privacy-center\/fides-consent\.js"><\/script>/g, '');
html = html.replace(/<script>[\s\S]*?window\.addEventListener\('FidesInitialized'[\s\S]*?<\/script>/g, '');

// Remove Zola tracking initialization
html = html.replace(/<script>[\s]*var zola = window\.zola \|\| \{[\s\S]*?<\/script>/g, '');

// Remove Datadog RUM tracking
html = html.replace(/<script>[\s]*\(function\(h,o,u,n,d\) \{[\s\S]*?window\.DD_RUM\.onReady\(function\(\) \{[\s\S]*?\}\)[\s\S]*?<\/script>/g, '');

// Remove Mixpanel tracking
html = html.replace(/<script>[\s]*\(function\(e,a\){[\s\S]*?Mixpanel\.init[\s\S]*?<\/script>/g, '');

// Remove Segment analytics
html = html.replace(/<script>[\s]*!\(function\(\){[\s\S]*?analytics\.load\([^)]+\)[\s\S]*?<\/script>/g, '');

// Remove Google Analytics (gtag)
html = html.replace(/<script async="" src="https:\/\/www\.googletagmanager\.com\/gtag\/js[^"]*"><\/script>/g, '');
html = html.replace(/<script>[\s]*window\.dataLayer = window\.dataLayer \|\| \[\];[\s\S]*?gtag\('js'[^<]*<\/script>/g, '');

// Remove any remaining CloudFront tracking scripts
html = html.replace(/<script[^>]*src="https:\/\/d1tntvpcrzvon2\.cloudfront\.net[^"]*"[^>]*><\/script>/g, '');

fs.writeFileSync('public/index.html', html, 'utf8');
console.log('✅ All tracking scripts removed!');
console.log('File size:', Math.round(html.length / 1024), 'KB');
