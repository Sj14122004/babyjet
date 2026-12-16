import { Grid, Review } from '@/components/site/blocks';
import { LinkButton } from '@/components/site/SiteLink';
import { PageIntro, Section, SitePage } from '@/components/site/SitePage';
import { AppText } from '@/components/ui/AppText';
import { useLayout } from '@/hooks/useLayout';

export default function Testimonials() {
  const { wide } = useLayout();
  return (
    <SitePage title={(s) => s.pages.testimonials.title} description={(s) => s.pages.testimonials.intro}>
      {({ pages: { testimonials }, items: { testimonial } }) => (
        <Section>
          <PageIntro title={testimonials.title} intro={testimonials.intro} />
          {testimonial.length ? (
            <Grid columns={wide ? 2 : 1}>
              {testimonial.map((r) => (
                <Review key={r.id} review={r} />
              ))}
            </Grid>
          ) : (
            <AppText muted>No reviews yet. Have you ordered from us? Tell us how it went.</AppText>
          )}
          <LinkButton href="/contact" title="Share your experience" variant={testimonial.length ? 'secondary' : 'primary'} style={{ alignSelf: 'flex-start' }} />
        </Section>
      )}
    </SitePage>
  );
}
