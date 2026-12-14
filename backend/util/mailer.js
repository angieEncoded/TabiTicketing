// Sending email. No mail account is connected yet, so nothing is sent and the app doesn't
// offer email notifications. Whichever way a shop sends mail plugs in here: call use() at
// startup with a function that takes { to, subject, text } and returns a promise.
let transport = null;

module.exports = {
    use: send => { transport = send; },
    available: () => Boolean(transport),
    send: message => transport(message),
};
