import { LinkButton } from '@/components/site/SiteLink';
import { PageIntro, Section, SitePage } from '@/components/site/SitePage';
import { SiteProvider } from '@/context/SiteContext';

export default function NotFound() {
  return (
    <SiteProvider>
      <SitePage title="Page not found">
        {() => (
          <Section>
            <PageIntro title="We can’t find that page" intro="The address may be wrong, or the page may have been removed." />
            <LinkButton href="/" title="Go to the home page" style={{ alignSelf: 'flex-start' }} />
          </Section>
        )}
      </SitePage>
    </SiteProvider>
  );
}
