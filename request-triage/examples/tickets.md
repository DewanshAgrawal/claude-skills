# Worked examples

Using `routing.csv`. These show the expected output shape for the cases that are easy to get wrong.

## 1. Plain request
> Hi, our invoice for November shows 40 seats but we only have 32 active users. Can you correct it? Thanks, Priya (Acme Ltd)

```
Category:    billing  (runner-up: none)
Owner:       Finance Ops
Priority:    normal
Confidence:  high: seat count dispute on an invoice
SLA:         24h
Context:     none
Summary:     Acme Ltd says the November invoice bills 40 seats but they have 32 active users.
Draft reply: Hi Priya, thanks for flagging this. Our finance team will check the seat count on your November invoice against your active users and reply within one business day. If you have a list of the users you expect to be billed for, feel free to send it over.
```

## 2. Two asks, two owners
> We can't get SSO working since yesterday (error AADSTS50011), and also, what would 50 more seats cost?

```
Category:    technical  (runner-up: account_access)
Owner:       Support Engineering
Priority:    high
Confidence:  high: SSO error with an error code; users likely blocked
SLA:         8h
Context:     none

Category:    sales  (runner-up: billing)
Owner:       Account Executive
Priority:    normal
Confidence:  high: pricing for additional seats
SLA:         24h
Context:     none
Summary:     SSO failing since yesterday with AADSTS50011; also asks the price of 50 more seats. Lead with SSO.
Draft reply: Thanks for reaching out. Our engineering support team is looking at the SSO error (AADSTS50011) and will be in touch within 8 hours; a screenshot of your identity provider's reply URL settings would help them. Separately, your account executive will send pricing for 50 additional seats within one business day.
```

## 3. Security
> I think someone is sending emails pretending to be you, asking our staff to "re-verify" their login on a strange link.

```
Category:    security  (runner-up: none)
Owner:       Security On-call
Priority:    urgent
Confidence:  high: phishing using the company's name
SLA:         1h
Context:     none
Summary:     Customer reports phishing emails impersonating us, sent to their staff.
Draft reply: Thank you for telling us straight away. Our security team has been alerted and will contact you within the hour. In the meantime, please ask your staff not to click the link or enter any details. Please don't forward passwords or login details to us; our team will tell you what information they need.
```

## 4. Other language
> مرحبا، لا أستطيع تسجيل الدخول منذ تغيير كلمة المرور

```
Category:    account_access  (runner-up: technical)
Owner:       Support
Priority:    high
Confidence:  high: cannot log in after a password change
SLA:         4h
Context:     none
Summary:     (Arabic) Customer cannot log in since changing their password.
Draft reply: (in Arabic) مرحبا، شكرا لتواصلك معنا. سيتواصل معك فريق الدعم خلال 4 ساعات لمساعدتك في استعادة الدخول. هل يمكنك إخبارنا بالبريد الإلكتروني المرتبط بحسابك ورسالة الخطأ التي تظهر لك إن وجدت؟
```

## 5. Personal data in the request
> My card 4111 1111 1111 1111 was charged twice this month, please refund one.

```
Category:    billing  (runner-up: none)
Owner:       Finance Ops
Priority:    normal
Confidence:  high: duplicate charge, refund request
SLA:         24h
Context:     none. Customer pasted a full card number: remove it from the ticket and ask them not to send it again.
Summary:     Customer reports a duplicate charge this month on [card number provided] and asks for one to be refunded.
Draft reply: Thanks for letting us know about the duplicate charge. Our finance team will look into it and reply within one business day. For your security, please don't send full card numbers by email; the last four digits and the charge date are enough for us to find it.
```

## 6. No action
> Automatic reply: I am out of the office until 5 January.

```
Category:    no_action
Summary:     Out-of-office auto-reply.
Draft reply: none
```
