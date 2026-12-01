import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ApiContentWrapper } from "@/components/ApiContentWrapper";
import { useTeamMembers } from "@/hooks/useTeamMembers";

export const TeamSection = () => {
  const { data, isLoading, error, refetch } = useTeamMembers();

  return (
    <section className="border-y bg-background py-14 sm:py-20" aria-labelledby="team-title">
      <div className="container">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b pb-5 sm:mb-10">
          <h2 id="team-title" className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            Notre équipe d’experts
          </h2>
          <Link to="/team" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline">
            Découvrir les profils <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ApiContentWrapper
          data={data}
          isLoading={isLoading}
          error={error}
          refetch={refetch}
          fallback={null}
          emptyMessage="Aucun membre d’équipe disponible pour le moment."
        >
          {(members) => (
            <ul role="list" className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
              {members.map((member) => (
                <li key={member.id} className="min-w-0">
                  <Avatar className="aspect-[4/5] h-auto w-full rounded-lg bg-muted">
                    <AvatarImage src={member.image} alt="" className="object-cover object-top saturate-[.8]" />
                    <AvatarFallback aria-hidden="true" className="rounded-lg text-2xl font-semibold">
                      {member.name.split(" ").map((word) => word[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="mt-3 text-base font-semibold leading-snug tracking-tight sm:text-lg">{member.name}</h3>
                  <p className="mt-1 text-sm leading-snug text-muted-foreground">{member.role}</p>
                </li>
              ))}
            </ul>
          )}
        </ApiContentWrapper>
      </div>
    </section>
  );
};
