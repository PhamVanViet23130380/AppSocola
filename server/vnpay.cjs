const http = require("node:http");

const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://localhost:3001");

    if (url.pathname === "/api/vnpay/ipn") {
        res.writeHead(503, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            RspCode: "99",
            Message: "VNPay integration not configured"
        }));

        return;
    }

    if (url.pathname === "/") {
        res.writeHead(200, {
            "Content-Type": "text/html; charset=utf-8"
        });

        res.end("<h1>ChocoLuxe</h1><p>Website bán socola - Môi trường thử nghiệm VNPay</p>");
        return;
    }

    res.writeHead(404);
    res.end();
});

server.listen(3001, "127.0.0.1", () => {
    console.log("VNPay server: http://localhost:3001");
});