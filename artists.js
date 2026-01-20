const axios = require("axios");
const cheerio = require("cheerio");
const fs = require("fs");
const nodemailer = require("nodemailer");

var artists = process.argv.slice(2);

// argument null checker
if (artists.length === 0) {
    console.log("No email sent. Please provide an Artist.");
    return;
}

// credentials.json reader
var credentials;

try {
    var data = fs.readFileSync("credentials.json");
    credentials = JSON.parse(data);
} catch (err) {
    console.log("Error: Could not read credentials.json");
    return;
}

var fromEmail = credentials.from;
var toEmail = credentials.to;
var sender_email = credentials.sender_email;
var sender_password = credentials.sender_password;

if (!fromEmail || !toEmail || !sender_email || !sender_password) {
    console.log("Invalid credentials.json — Missing required keys.");
    return;
}

// Scraper
var url = "http://www.popvortex.com/music/charts/top-rap-songs.php";

axios.get(url)
    .then(function (response) {
        var html = response.data;
        var $ = cheerio.load(html);

        var results = [];

        $(".chart-content").slice(0, 25).each(function () {
            var artist = $(this).find(".artist").text().trim();
            var song = $(this).find(".title").text().trim();

            if (artist.length === 0 || song.length === 0) return;

            for (var i = 0; i < artists.length; i++) {
                var target = artists[i];
                if (artist.includes(target) || song.includes(target)) {
                    results.push({
                        artist: artist,
                        song: song
                    });
                }
            }
        });

        if (results.length === 0) {
            console.log("No email sent: Specified artist(s) not found.");
            return;
        }

        var subject = buildSubject(artists);

        var htmlBody = "<h2>Your Matches</h2>";

        for (var r = 0; r < results.length; r++) {
            htmlBody += "<p><b>" + results[r].artist +
                "</b>: <i>" + results[r].song + "</i></p>";
        }

        sendEmail(subject, htmlBody);

    })
    .catch(function (err) {
        console.log("Error fetching site:", err);
    });

function buildSubject(list) {
    if (list.length === 1) {
        return "Your artist(s) are: " + list[0];
    }

    var formatted = "";

    for (var i = 0; i < list.length; i++) {
        if (i === list.length - 1) {
            formatted += "and " + list[i];
        } else {
            formatted += list[i] + ", ";
        }
    }

    return "Your artist(s) are: " + formatted;
}

// Nodemailer
function sendEmail(subject, htmlBody) {

    var transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: sender_email,
            pass: sender_password
        }
    });

    var mailOptions = {
        from: fromEmail,
        to: toEmail,
        subject: subject,
        html: htmlBody
    };

    transporter.sendMail(mailOptions, function (error, info) {
        if (error) {
            console.log("Error sending email:", error);
        } else {
            console.log("Email sent successfully:", info.response);
        }
    });
}