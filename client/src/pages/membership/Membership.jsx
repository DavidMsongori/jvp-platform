import PageLayout from "../../components/common/PageLayout";
import PageHero from "../../components/common/PageHero";
import PageSection from "../../components/common/PageSection";

function Membership() {
  return (
    <PageLayout>
      <PageHero
        title="JVP Membership"
        subtitle="Become part of the largest youth movement in Kenya's Coast region."
        breadcrumb="Membership"
      />

      <PageSection title="Join JVP">
        <p>
          Register, activate your membership, access opportunities,
          participate in programmes and connect with thousands
          of young people across the Coast region.
        </p>
      </PageSection>
    </PageLayout>
  );
}

export default Membership;