// The API reference pulls postman-collection, which only uses faker for Postman's random
// variables. The faker version it can load is vulnerable and this site never uses them.
const none = new Proxy(() => '', {get: (_, key) => (key === 'then' ? undefined : none)});

module.exports = none;
