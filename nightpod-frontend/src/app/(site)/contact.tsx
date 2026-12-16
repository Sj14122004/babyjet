import { Split } from '@/components/site/blocks';
import { ContactDetails } from '@/components/site/ContactDetails';
import { ContactForm } from '@/components/site/forms';
import { LinkButton } from '@/components/site/SiteLink';
import { PageIntro, Section, SitePage } from '@/components/site/SitePage';
import { EmergencyNotice } from '@/components/EmergencyNotice';
import { AppText } from '@/components/ui/AppText';

export default function Contact() {
  return (
    <SitePage title={(s) => s.pages.contact.title} description={(s) => s.pages.contact.intro}>
      {({ pages: { contact, site }, topics }) => (
        <Section>
          <PageIntro title={contact.title} intro={contact.intro} />
          <Split
            left={<ContactForm topics={topics} />}
            right={
              <>
                <ContactDetails site={site} />
                {contact.supportText ? <AppText>{contact.supportText}</AppText> : null}
                <LinkButton href="/faqs" title="Read the FAQs" variant="secondary" style={{ alignSelf: 'flex-start' }} />
              </>
            }
          />
          <EmergencyNotice />
        </Section>
      )}
    </SitePage>
  );
}
