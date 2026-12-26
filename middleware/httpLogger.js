const morgan = require("morgan");
const logger = require("../config/logger");

const httpLogger = morgan((tokens, req, res) => {
    return JSON.stringify({
        type: "http_request",
        method: tokens.method(req, res),
        url: req.originalUrl.split("?")[0],
        status: Number(tokens.status(req, res)),
        response_time_ms: Number(
            tokens["response-time"](req, res)
        )
    });
}, {
    stream: {
        write: (message) => {
            logger.http("HTTP request", JSON.parse(message));
        }
    }
});

module.exports = httpLogger;