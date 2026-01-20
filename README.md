# Basic Web Scraper
A web application that scrapes the following url: http://www.popvortex.com/music/charts/top-rap-songs.php 
and sends an email of all artists & songs that are sung by the specified artists given via the command line.

Accomplised using CommonJS, requests/Axios, cheerio, and nodemailer modules to parse popvortex and email specific parts
to an end-user.

To use: 
1. Download files locally
2. Update credentials.json to your email preferences
3. Run node artists.js <desired artist>

Constraints:
 The specified artists must be read in via the command line
• If no artist(s) are specified, no email will be sent
• If the specified artist(s) are not found on the website, no email will be sent
• If the specified artist(s) are found on the website:– Email will be sent from an email account of your choice, to an email
account of your choice
