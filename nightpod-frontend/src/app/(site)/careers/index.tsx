import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { RichText, Split } from '@/components/site/blocks';
import { ApplicationForm } from '@/components/site/forms';
import { SiteLink } from '@/components/site/SiteLink';
import { Heading, PageIntro, Section, SitePage } from '@/components/site/SitePage';
import { AppText } from '@/components/ui/AppText';
import { useTheme } from '@/context/PreferencesContext';
import { spacing } from '@/theme';

export default function Careers() {
  const p = useTheme();
  return (
    <SitePage title={(s) => s.pages.careers.title} description={(s) => s.pages.careers.intro}>
      {({ pages: { careers }, items: { job } }) => {
        const left = (
          <>
            {careers.body ? <RichText source={careers.body} /> : null}
            <Heading>Openings and internships</Heading>
            {job.length ? (
              <View>
                {job.map((j) => (
                  <SiteLink key={j.id} href={`/careers/${j.slug}`} style={[styles.job, { borderTopColor: p.border }]}>
                    <View style={styles.text}>
                      <Heading level={3}>{j.title}</Heading>
                      <AppText variant="small" muted>
                        {[j.type, j.location, j.pay].filter(Boolean).join(', ')}
                      </AppText>
                      <AppText>{j.summary}</AppText>
                    </View>
                    <Ionicons name="chevron-forward" size={22} color={p.primary} />
                  </SiteLink>
                ))}
              </View>
            ) : (
              <AppText muted>There are no openings right now.</AppText>
            )}
          </>
        );
        return (
          <Section>
            <PageIntro title={careers.title} intro={careers.intro} />
            {careers.openApplications ? <Split even left={left} right={<ApplicationForm />} /> : left}
          </Section>
        );
      }}
    </SitePage>
  );
}

const styles = StyleSheet.create({
  job: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, borderTopWidth: 1, paddingVertical: spacing.lg },
  text: { flex: 1, gap: 4 },
});
