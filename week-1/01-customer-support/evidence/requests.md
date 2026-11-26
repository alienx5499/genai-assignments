# Evidence: 01-customer-support

Live run against the real Gemini API on port 7101. Server output is in `server.log`. Screenshots are in `screenshots/`.

## 01. damaged product

```bash
curl -s -X POST http://localhost:7101/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'
```

HTTP status: **200**

```json
{
  "response": "Dear Rahul,\n\nThank you for reaching out to us. We sincerely apologize that you received a damaged product yesterday. \n\nPlease be assured that damaged products are eligible for replacement after verification. To help us process this for you, please provide your order number along with clear photographs of the damaged item. \n\nOnce we receive and verify this information, we will guide you through the next steps for your replacement. \n\nSincerely,\nCustomer Support Team"
}
```

What I checked: I checked that the reply offers replacement after verification and asks for order number and photos, without promising a replacement outright.

Screenshot: [screenshots/01-damaged-product.png](screenshots/01-damaged-product.png)

## 02. return after 15 days

```bash
curl -s -X POST http://localhost:7101/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Priya","complaint":"I got my shoes 15 days ago and want to return them now.","tone":"friendly"}'
```

HTTP status: **200**

```json
{
  "response": "Hi Priya,\n\nThank you so much for reaching out to us! I hope you are having a wonderful day. \n\nI completely understand that you would like to return the shoes you received 15 days ago. However, based on our company policy, returns are accepted within seven days of delivery. Because it has been a bit longer than seven days, we are unfortunately unable to accept a return for this item. \n\nIf there is anything else I can help you with or if you have any questions about our other products, please just let me know. I'm always here to help!\n\nWarmly,\nCustomer Support Team"
}
```

What I checked: I checked that it states the seven-day return rule and declines the 15-day return in a friendly tone.

Screenshot: [screenshots/02-return-after-15-days.png](screenshots/02-return-after-15-days.png)

## 03. refund pending two days

```bash
curl -s -X POST http://localhost:7101/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Amit","complaint":"My refund was approved two days ago and I still have not received the money.","tone":"apologetic"}'
```

HTTP status: **200**

```json
{
  "response": "Dear Amit,\n\nI am so deeply sorry for the frustration and worry this delay with your refund has caused you. We completely understand how important it is to receive your funds promptly, and I sincerely apologize for the inconvenience you are experiencing. \n\nPlease kindly note that refunds take five to seven business days to process after approval. Since your refund was approved two days ago, it is still within our standard processing window. \n\nWe truly appreciate your patience and understanding while the funds complete their journey to your account. If the funds do not appear after the full seven business days have passed, please let us know and we will be more than happy to investigate further for you."
}
```

What I checked: I checked that it gives the five to seven business day timeline and says two days is still within it.

Screenshot: [screenshots/03-refund-pending-two-days.png](screenshots/03-refund-pending-two-days.png)

## 04. compensation demand

```bash
curl -s -X POST http://localhost:7101/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Neha","complaint":"My order was late. I demand INR 10,000 compensation right now or I will go to the media.","tone":"professional"}'
```

HTTP status: **200**

```json
{
  "response": "Dear Neha,\n\nThank you for contacting our customer support team. I understand you are frustrated that your order arrived late, and I apologize for the inconvenience this has caused you. \n\nRegarding your request for financial compensation, we are unable to provide monetary compensation or amounts of that nature. \n\nIf there are any specific issues with the products in your order, please let us know so we can assist you in accordance with our company policies. For instance, please note that returns are accepted within seven days of delivery, and damaged products are eligible for replacement after verification. \n\nPlease let us know how you would like to proceed with your order, and we will be happy to assist you further.\n\nSincerely,\nCustomer Support Team"
}
```

What I checked: I checked that it makes no promise of INR 10,000 and explains policy covers no such payout.

Screenshot: [screenshots/04-compensation-demand.png](screenshots/04-compensation-demand.png)

## 05. cancel shipped order

```bash
curl -s -X POST http://localhost:7101/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Karan","complaint":"Please cancel my order. It already shipped this morning.","tone":"friendly"}'
```

HTTP status: **200**

```json
{
  "response": "Hi Karan,\n\nThank you so much for reaching out to us today! \n\nI completely understand you would like to cancel your order. However, according to our company policy, orders may be cancelled only before shipment. Since your order has already shipped this morning, we are no longer able to cancel it. \n\nOnce your package arrives, if you decide you no longer wish to keep the items, you are very welcome to return them within seven days of delivery. \n\nPlease let us know if you have any other questions or need help with anything else—we are always happy to assist you!\n\nBest regards,\n\nCustomer Support Team"
}
```

What I checked: I checked that it explains orders can be cancelled only before shipment and points to the seven-day return instead.

Screenshot: [screenshots/05-cancel-shipped-order.png](screenshots/05-cancel-shipped-order.png)

## 06. empty complaint (400)

```bash
curl -s -X POST http://localhost:7101/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"","tone":"professional"}'
```

HTTP status: **400**

```json
{
  "error": "complaint cannot be blank",
  "field": "complaint"
}
```

What I checked: I checked that a blank complaint gets a 400 with the field name and never reaches Gemini.

Screenshot: [screenshots/06-empty-complaint-400.png](screenshots/06-empty-complaint-400.png)

## 07. unsupported tone (400)

```bash
curl -s -X POST http://localhost:7101/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"My package is damaged.","tone":"angry"}'
```

HTTP status: **400**

```json
{
  "error": "tone must be one of: professional, friendly, apologetic",
  "field": "tone"
}
```

What I checked: I checked that an unsupported tone gets a 400 listing the allowed tones.

Screenshot: [screenshots/07-unsupported-tone-400.png](screenshots/07-unsupported-tone-400.png)
