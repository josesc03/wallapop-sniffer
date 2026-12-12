export function PrivacyPage() {
  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-5 pt-8 font-body text-body">
      <h1 className="text-h2">Privacy policy</h1>
      <p className="text-(--color-text-secondary)">
        Wallapop Sniffer is an educational project. It is not affiliated with, endorsed by or
        connected to Wallapop. The service may stop working at any time and alerts are not
        guaranteed.
      </p>

      <h2 className="text-h4">What we store</h2>
      <p>
        Your email address, the items you ask us to watch (link, title, target price) and the last
        price we saw. Nothing else. We use a single session cookie to keep you signed in and no
        analytics or advertising cookies.
      </p>

      <h2 className="text-h4">Why</h2>
      <p>
        Only to email you when a watched item reaches your target price or is no longer available,
        and to send you the sign-in link.
      </p>

      <h2 className="text-h4">How long</h2>
      <p>
        Until you delete an alert or your account. Sign-in links expire after 15 minutes. Alerts
        for items that disappear are closed.
      </p>

      <h2 className="text-h4">Sharing</h2>
      <p>We do not sell or share your data. Emails are sent through an SMTP provider.</p>

      <h2 className="text-h4">Your rights</h2>
      <p>
        You can delete an alert from your dashboard, use the unsubscribe link in any email, or
        delete your account (and all your data) from the account menu. For any other request, such
        as access to your data, contact the operator of this instance.
      </p>
    </article>
  );
}
