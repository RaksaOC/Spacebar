var StepsLibrary: any = [
  { id: "rocket", u: "Δv:m/s c_e:m/s m_i:kg m_f:kg", q: "Δv = c_e ln(m_i/m_f)", g: "Propulsion", n: "Rocket equation", k: "tsiolkovsky delta v ideal", f: "\\Delta v = c_e \\ln\\frac{m_i}{m_f}", s: [
    ["Momentum stays the same", "m v = (m-\\mu)(v+dv) + \\mu\\,(v-c_e)", "Nothing pushes from outside. In a moment the rocket throws a little gas \\(\\mu\\) backwards at speed \\(c_e\\) and gains a little speed \\(dv\\)."],
    ["Expand", "0 = m\\,dv - \\mu\\,dv - \\mu\\,c_e", "\\(mv\\) is on both sides, and so are \\(+\\mu v\\) and \\(-\\mu v\\). They cancel."],
    ["Drop the tiny term", "m\\,dv = c_e\\,\\mu", "\\(\\mu\\) and \\(dv\\) are both tiny, so \\(\\mu\\,dv\\) is tiny times tiny. It vanishes as the moment gets shorter."],
    ["The rocket loses that gas", "m\\,dv = -c_e\\,dm", "\\(dm\\) is the change of the rocket’s mass. It gets lighter by \\(\\mu\\), so \\(\\mu = -dm\\)."],
    ["Divide by \\(m\\)", "dv = -c_e\\,\\frac{dm}{m}", "Now \\(v\\) is alone on one side and \\(m\\) on the other, so each side can be added up."],
    ["Integrate from start to end", "\\int_{v_i}^{v_f}\\!dv = -c_e\\int_{m_i}^{m_f}\\!\\frac{dm}{m}", "Add up all the little changes of the whole burn. \\(c_e\\) doesn’t change, so it stays in front."],
    ["\\(\\int \\frac{dm}{m} = \\ln m\\)", "\\Delta v = -c_e\\,\\ln\\frac{m_f}{m_i}", "\\(\\ln m_f - \\ln m_i = \\ln\\frac{m_f}{m_i}\\)."],
    ["Flip the fraction", "\\Delta v = c_e\\,\\ln\\frac{m_i}{m_f}", "\\(-\\ln\\frac{a}{b} = \\ln\\frac{b}{a}\\)."]] },
  { id: "isp", u: "I_sp:s c_e:m/s g_0:m/s^2", q: "I_sp = c_e/g_0", g: "Propulsion", n: "Specific impulse", k: "isp efficiency fuel seconds", f: "I_{sp} = \\frac{c_e}{g_0}", s: [
    ["Thrust from the gas", "F = \\dot{m}\\,c_e", "Every second \\(\\dot{m}\\) kilograms leave at speed \\(c_e\\). Force is momentum per second."],
    ["Push over a time \\(t\\)", "F\\,t = \\dot{m}\\,t\\,c_e", "The total push of the burn is force times time."],
    ["Divide by the weight of that gas", "I_{sp} = \\frac{F\\,t}{\\dot{m}\\,t\\,g_0}", "Specific impulse is the push you get for each newton of propellant, weighed on Earth."],
    ["Put in the push, cancel", "I_{sp} = \\frac{c_e}{g_0}", "\\(\\dot{m}\\,t\\) is above and below. What is left is in seconds."]] },
  { id: "prop", u: "m_p:kg m_i:kg Δv:m/s c_e:m/s", q: "m_p = m_i (1 - e^(-Δv/c_e))", g: "Propulsion", n: "Propellant needed", k: "mass ratio fraction fuel", f: "m_p = m_i\\left(1 - e^{-\\Delta v/c_e}\\right)", s: [
    ["Rocket equation", "\\Delta v = c_e\\ln\\frac{m_i}{m_f}", "Look up Rocket equation for where it comes from."],
    ["Mass ratio", "\\frac{m_i}{m_f} = e^{\\Delta v/c_e}", "Divide by \\(c_e\\), then \\(e\\) to the power of both sides."],
    ["Solve for \\(m_f\\)", "m_f = m_i\\,e^{-\\Delta v/c_e}", "One over \\(e^x\\) is \\(e^{-x}\\)."],
    ["Burnt is start minus end", "m_p = m_i - m_f", "All the mass that is gone was propellant."],
    ["Put in \\(m_f\\)", "m_p = m_i\\left(1 - e^{-\\Delta v/c_e}\\right)", "Take \\(m_i\\) out of both terms."]] },
  { id: "stage", u: "Δv:m/s c_1:m/s c_2:m/s m_1:kg m_2:kg m_3:kg m_4:kg", q: "Δv = c_1 ln(m_1/m_2) + c_2 ln(m_3/m_4)", g: "Propulsion", n: "Two stages", k: "staging multistage launcher", f: "\\Delta v = c_1\\ln\\frac{m_1}{m_2} + c_2\\ln\\frac{m_3}{m_4}", s: [
    ["First burn", "v_1 = c_1\\ln\\frac{m_1}{m_2}", "The rocket equation, from full \\(m_1\\) to the end of the first stage \\(m_2\\)."],
    ["Drop the empty stage", "m_3 = m_2 - m_s", "\\(m_s\\) is the empty first stage. It is let go gently, so the speed stays the same."],
    ["Second burn", "v_2 = c_2\\ln\\frac{m_3}{m_4}", "The rocket equation again. It starts lighter, without the dead weight."],
    ["Add the speeds", "\\Delta v = c_1\\ln\\frac{m_1}{m_2} + c_2\\ln\\frac{m_3}{m_4}", "The second burn starts at the speed where the first one ended."]] },
  { id: "thrust", u: "F:N m_dot:kg/s v_e:m/s p_e:Pa p_a:Pa A_e:m^2", q: "F = m_dot v_e + (p_e - p_a) A_e", g: "Propulsion", n: "Thrust", k: "force engine nozzle pressure", f: "F = \\dot{m}\\,v_e + (p_e - p_a)A_e", s: [
    ["Momentum of the gas", "F_1 = \\dot{m}\\,v_e", "Every second \\(\\dot{m}\\) kilograms leave at speed \\(v_e\\). The rocket is pushed the other way just as hard."],
    ["Pressure at the exit", "F_2 = p_e A_e - p_a A_e", "The gas presses with \\(p_e\\) on the exit area \\(A_e\\). The air outside presses back with \\(p_a\\)."],
    ["Take out \\(A_e\\)", "F_2 = (p_e - p_a)A_e", "In space \\(p_a = 0\\), so the same engine pushes harder there."],
    ["Add both", "F = \\dot{m}\\,v_e + (p_e - p_a)A_e", "The first part is nearly always the big one."]] },
  { id: "nozzle", u: "v_e:m/s R:J/kg/K T_c:K p_e:bar p_c:bar", q: "v_e = sqrt(2 gamma/(gamma - 1) R T_c (1 - (p_e/p_c)^((gamma - 1)/gamma)))", g: "Propulsion", n: "Nozzle exit speed", k: "exhaust velocity isentropic de laval combustion", f: "v_e = \\sqrt{\\frac{2\\gamma}{\\gamma-1}R\\,T_c\\left(1-\\left(\\frac{p_e}{p_c}\\right)^{\\frac{\\gamma-1}{\\gamma}}\\right)}", s: [
    ["Energy stays the same", "c_p T_c = c_p T_e + \\frac{v_e^2}{2}", "In the chamber the gas is hot and nearly still. In the nozzle heat turns into speed."],
    ["Solve for \\(v_e\\)", "v_e = \\sqrt{2 c_p T_c\\left(1-\\frac{T_e}{T_c}\\right)}", "Bring \\(c_p T_e\\) over, take out \\(T_c\\), times 2, square root."],
    ["Ideal gas", "c_p = \\frac{\\gamma R}{\\gamma-1}", "\\(\\gamma\\) is the ratio of the heat capacities. \\(R\\) is the gas constant of this gas, per kilogram."],
    ["No heat lost, no friction", "\\frac{T_e}{T_c} = \\left(\\frac{p_e}{p_c}\\right)^{\\frac{\\gamma-1}{\\gamma}}", "Such a flow is called isentropic. The gas cools as its pressure falls."],
    ["Put both in", "v_e = \\sqrt{\\frac{2\\gamma}{\\gamma-1}R\\,T_c\\left(1-\\left(\\frac{p_e}{p_c}\\right)^{\\frac{\\gamma-1}{\\gamma}}\\right)}", "Hot gas, light gas (a big \\(R\\)) and a high chamber pressure give more speed."]] },
  { id: "climb", u: "Δv:m/s c_e:m/s m_i:kg m_f:kg g:m/s^2 t:s", q: "Δv = c_e ln(m_i/m_f) - g t", g: "Propulsion", n: "Vertical launch", k: "gravity loss launch dynamics", f: "\\Delta v = c_e\\ln\\frac{m_i}{m_f} - g\\,t", s: [
    ["Thrust against weight", "m\\,\\frac{dv}{dt} = -c_e\\,\\frac{dm}{dt} - m\\,g", "Straight up, gravity pulls against the engine all the time."],
    ["Divide by \\(m\\), times \\(dt\\)", "dv = -c_e\\,\\frac{dm}{m} - g\\,dt", "Now each term has only one thing that changes."],
    ["Integrate over the burn", "\\Delta v = -c_e\\ln\\frac{m_f}{m_i} - g\\,t", "\\(t\\) is how long the engine burns."],
    ["Flip the fraction", "\\Delta v = c_e\\ln\\frac{m_i}{m_f} - g\\,t", "\\(g\\,t\\) is the gravity loss. A short burn loses less."]] },
  { id: "twobody", q: "", g: "Orbits", n: "Two-body problem", k: "equation of motion newton gravity", f: "\\ddot{\\mathbf{r}} = -\\frac{\\mu}{r^3}\\,\\mathbf{r}", s: [
    ["Pull on the satellite", "m\\,\\ddot{\\mathbf{r}}_2 = -\\frac{G M m}{r^3}\\,\\mathbf{r}", "\\(\\mathbf{r}\\) points from the Earth to the satellite. \\(\\frac{\\mathbf{r}}{r}\\) is only the direction, so this is \\(\\frac{GMm}{r^2}\\) towards the Earth."],
    ["Pull on the Earth", "M\\,\\ddot{\\mathbf{r}}_1 = +\\frac{G M m}{r^3}\\,\\mathbf{r}", "Just as strong, the other way."],
    ["Subtract the accelerations", "\\ddot{\\mathbf{r}}_2 - \\ddot{\\mathbf{r}}_1 = -\\frac{G (M+m)}{r^3}\\,\\mathbf{r}", "Divide the first by \\(m\\) and the second by \\(M\\). Since \\(\\mathbf{r} = \\mathbf{r}_2 - \\mathbf{r}_1\\), the left side is \\(\\ddot{\\mathbf{r}}\\)."],
    ["The satellite is tiny", "\\ddot{\\mathbf{r}} = -\\frac{\\mu}{r^3}\\,\\mathbf{r}", "\\(M + m \\approx M\\), and \\(\\mu = GM\\)."]] },
  { id: "angmom", q: "", g: "Orbits", n: "Angular momentum stays the same", k: "conservation kepler second law area", f: "\\mathbf{h} = \\mathbf{r}\\times\\mathbf{v} = \\text{constant}", s: [
    ["Change of \\(\\mathbf{h}\\)", "\\frac{d\\mathbf{h}}{dt} = \\mathbf{v}\\times\\mathbf{v} + \\mathbf{r}\\times\\ddot{\\mathbf{r}}", "The product rule on \\(\\mathbf{r}\\times\\mathbf{v}\\)."],
    ["First part is zero", "\\frac{d\\mathbf{h}}{dt} = \\mathbf{r}\\times\\ddot{\\mathbf{r}}", "A vector crossed with itself is zero."],
    ["Put in gravity", "\\frac{d\\mathbf{h}}{dt} = -\\frac{\\mu}{r^3}\\,\\mathbf{r}\\times\\mathbf{r}", "From Two-body problem."],
    ["Zero again", "\\frac{d\\mathbf{h}}{dt} = 0", "So \\(\\mathbf{h}\\) never changes: the orbit stays in one plane and sweeps equal areas in equal times."]] },
  { id: "energy", u: "varepsilon:km^2/s^2 v:km/s r:km mu:km^3/s^2", q: "varepsilon = v^2/2 - mu/r", g: "Orbits", n: "Orbital energy", k: "conservation specific mechanical", f: "\\varepsilon = \\frac{v^2}{2} - \\frac{\\mu}{r}", s: [
    ["Multiply by the velocity", "\\mathbf{v}\\cdot\\dot{\\mathbf{v}} = -\\frac{\\mu}{r^3}\\,\\mathbf{r}\\cdot\\mathbf{v}", "The dot product of \\(\\mathbf{v}\\) with both sides of Two-body problem."],
    ["Only the lengths matter", "v\\,\\dot{v} = -\\frac{\\mu}{r^2}\\,\\dot{r}", "\\(\\mathbf{v}\\cdot\\dot{\\mathbf{v}} = v\\,\\dot{v}\\) and \\(\\mathbf{r}\\cdot\\mathbf{v} = r\\,\\dot{r}\\)."],
    ["Both are derivatives", "\\frac{d}{dt}\\left(\\frac{v^2}{2}\\right) = \\frac{d}{dt}\\left(\\frac{\\mu}{r}\\right)", "The chain rule, backwards."],
    ["Bring it over", "\\frac{d}{dt}\\left(\\frac{v^2}{2} - \\frac{\\mu}{r}\\right) = 0", "So this difference is the same everywhere on the orbit. It is the energy per kilogram."]] },
  { id: "energya", u: "varepsilon:km^2/s^2 a:km mu:km^3/s^2", q: "varepsilon = -mu/(2a)", g: "Orbits", n: "Energy from the size", k: "semi major axis specific", f: "\\varepsilon = -\\frac{\\mu}{2a}", s: [
    ["Same angular momentum", "r_p v_p = r_a v_a", "At perigee and apogee the speed is at a right angle to the radius."],
    ["Same energy", "\\frac{v_p^2}{2} - \\frac{\\mu}{r_p} = \\frac{v_a^2}{2} - \\frac{\\mu}{r_a}", "From Orbital energy."],
    ["Put in \\(v_a\\)", "\\frac{v_p^2}{2}\\left(1 - \\frac{r_p^2}{r_a^2}\\right) = \\frac{\\mu}{r_p} - \\frac{\\mu}{r_a}", "\\(v_a = \\frac{r_p v_p}{r_a}\\) from the first step."],
    ["Solve for \\(\\frac{v_p^2}{2}\\)", "\\frac{v_p^2}{2} = \\frac{\\mu\\,r_a}{r_p (r_p + r_a)}", "\\(r_a^2 - r_p^2 = (r_a - r_p)(r_a + r_p)\\), and \\((r_a - r_p)\\) cancels."],
    ["The long axis", "r_p + r_a = 2 a", "Perigee and apogee are the two ends of the ellipse."],
    ["Put it in the energy", "\\varepsilon = \\frac{\\mu\\,r_a}{2 a\\,r_p} - \\frac{\\mu}{r_p}", "At perigee, but the energy is the same everywhere."],
    ["Simplify", "\\varepsilon = -\\frac{\\mu}{2 a}", "\\(r_a - 2a = -r_p\\). Only the size of the orbit counts, not its shape."]] },
  { id: "circ", u: "v:km/s r:km mu:km^3/s^2", q: "v = sqrt(mu/r)", g: "Orbits", n: "Circular orbit speed", k: "velocity satellite", f: "v = \\sqrt{\\frac{\\mu}{r}}", s: [
    ["Gravity keeps it on the circle", "\\frac{G M m}{r^2} = \\frac{m v^2}{r}", "Going round needs a pull towards the middle of \\(\\frac{mv^2}{r}\\). Gravity is the only pull there is."],
    ["Cancel \\(m\\), times \\(r\\)", "\\frac{G M}{r} = v^2", "The mass of the satellite is on both sides. A heavy one and a light one go equally fast."],
    ["Write \\(\\mu = GM\\)", "v^2 = \\frac{\\mu}{r}", "\\(\\mu\\) is measured far more exactly than \\(G\\) or \\(M\\) alone."],
    ["Square root", "v = \\sqrt{\\frac{\\mu}{r}}", "Higher orbits are slower."]] },
  { id: "esc", u: "v_esc:km/s r:km mu:km^3/s^2", q: "v_esc = sqrt(2mu/r)", g: "Orbits", n: "Escape speed", k: "velocity leave earth", f: "v_{esc} = \\sqrt{\\frac{2\\mu}{r}}", s: [
    ["Just enough energy", "\\frac{1}{2} m v^2 - \\frac{\\mu m}{r} = 0", "It gets infinitely far and has no speed left there, so its energy is zero. Energy doesn’t change on the way."],
    ["Cancel \\(m\\)", "\\frac{v^2}{2} = \\frac{\\mu}{r}", "Every term has \\(m\\)."],
    ["Times 2, square root", "v_{esc} = \\sqrt{\\frac{2\\mu}{r}}", "\\(\\sqrt2\\) times the circular speed at the same height."]] },
  { id: "vis", u: "v:km/s r:km a:km mu:km^3/s^2", q: "v = sqrt(mu(2/r - 1/a))", g: "Orbits", n: "Vis-viva", k: "energy ellipse elliptical velocity", f: "v = \\sqrt{\\mu\\left(\\frac{2}{r}-\\frac{1}{a}\\right)}", s: [
    ["Same energy at both ends", "\\frac{v_p^2}{2} - \\frac{\\mu}{r_p} = \\frac{v_a^2}{2} - \\frac{\\mu}{r_a}", "\\(p\\) is the lowest point of the orbit and \\(a\\) the highest. Energy is the same everywhere."],
    ["Same angular momentum", "v_a = v_p\\,\\frac{r_p}{r_a}", "Gravity pulls straight to the middle, so \\(r\\,v\\) is the same at both ends."],
    ["Put it in, solve for \\(v_p^2\\)", "\\frac{v_p^2}{2} = \\frac{\\mu\\,r_a}{r_p\\,(r_a+r_p)}", "\\(\\frac{1}{r_p}-\\frac{1}{r_a} = \\frac{r_a-r_p}{r_p r_a}\\) and \\(r_a^2-r_p^2 = (r_a-r_p)(r_a+r_p)\\). The \\(r_a-r_p\\) cancels."],
    ["Write \\(r_a+r_p = 2a\\)", "\\frac{v_p^2}{2} - \\frac{\\mu}{r_p} = -\\frac{\\mu}{2a}", "Both ends together are the long axis. So the energy depends only on \\(a\\)."],
    ["True at every point", "\\frac{v^2}{2} - \\frac{\\mu}{r} = -\\frac{\\mu}{2a}", "Energy is the same everywhere, so it holds at any \\(r\\)."],
    ["Solve for \\(v\\)", "v = \\sqrt{\\mu\\left(\\frac{2}{r}-\\frac{1}{a}\\right)}", "On a circle \\(a = r\\), and this becomes \\(\\sqrt{\\mu/r}\\)."]] },
  { id: "conic", u: "r:km p:km theta:°", q: "r = p/(1 + e cos(theta))", g: "Orbits", n: "Shape of the orbit", k: "conic section ellipse trajectory kepler first law", f: "r = \\frac{p}{1 + e\\cos\\theta},\\quad p = \\frac{h^2}{\\mu}", s: [
    ["Cross with \\(\\mathbf{h}\\)", "\\ddot{\\mathbf{r}}\\times\\mathbf{h} = -\\frac{\\mu}{r^3}\\,\\mathbf{r}\\times\\mathbf{h}", "Both sides of Two-body problem. \\(\\mathbf{h} = \\mathbf{r}\\times\\mathbf{v}\\) never changes."],
    ["Both are derivatives", "\\frac{d}{dt}\\left(\\mathbf{v}\\times\\mathbf{h}\\right) = \\mu\\,\\frac{d}{dt}\\left(\\frac{\\mathbf{r}}{r}\\right)", "Work out \\(\\mathbf{r}\\times(\\mathbf{r}\\times\\mathbf{v})\\) and compare it with the quotient rule on \\(\\frac{\\mathbf{r}}{r}\\)."],
    ["Integrate", "\\mathbf{v}\\times\\mathbf{h} = \\mu\\left(\\frac{\\mathbf{r}}{r} + \\mathbf{e}\\right)", "\\(\\mathbf{e}\\) is the constant that comes with it. It points to the perigee and its length is \\(e\\)."],
    ["Dot with \\(\\mathbf{r}\\)", "h^2 = \\mu\\,(r + r\\,e\\cos\\theta)", "\\(\\mathbf{r}\\cdot(\\mathbf{v}\\times\\mathbf{h}) = h^2\\). \\(\\theta\\) is the angle from the perigee."],
    ["Solve for \\(r\\)", "r = \\frac{h^2/\\mu}{1 + e\\cos\\theta}", "\\(e = 0\\) is a circle, below 1 an ellipse, 1 a parabola, above 1 a hyperbola."]] },
  { id: "ecc", u: "r_a:km r_p:km", q: "e = (r_a - r_p)/(r_a + r_p)", g: "Orbits", n: "Eccentricity", k: "perigee apogee shape", f: "e = \\frac{r_a - r_p}{r_a + r_p}", s: [
    ["Closest, at \\(\\theta = 0\\)", "r_p = \\frac{p}{1 + e}", "\\(\\cos 0 = 1\\) in Shape of the orbit."],
    ["Farthest, at \\(\\theta = 180°\\)", "r_a = \\frac{p}{1 - e}", "\\(\\cos 180° = -1\\)."],
    ["\\(p\\) is the same", "r_p (1 + e) = r_a (1 - e)", "Solve both for \\(p\\)."],
    ["Collect \\(e\\)", "e\\,(r_a + r_p) = r_a - r_p", "Everything with \\(e\\) on the left."],
    ["Divide", "e = \\frac{r_a - r_p}{r_a + r_p}", "Use distances from the Earth’s centre, not heights."]] },
  { id: "vper", u: "v_p:km/s r_a:km r_p:km mu:km^3/s^2", q: "v_p = sqrt(2 mu r_a/(r_p (r_a + r_p)))", g: "Orbits", n: "Speed at perigee", k: "velocity ellipse fastest", f: "v_p = \\sqrt{\\frac{2\\mu\\,r_a}{r_p (r_a + r_p)}}", s: [
    ["Vis-viva at perigee", "v_p^2 = \\mu\\left(\\frac{2}{r_p} - \\frac{1}{a}\\right)", "With \\(r = r_p\\)."],
    ["The long axis", "a = \\frac{r_a + r_p}{2}", "Half of the way from perigee to apogee."],
    ["Put in \\(a\\)", "v_p^2 = 2\\mu\\left(\\frac{1}{r_p} - \\frac{1}{r_a + r_p}\\right)", "2 is in both terms, so it goes in front."],
    ["One fraction", "v_p^2 = \\frac{2\\mu\\,r_a}{r_p (r_a + r_p)}", "\\((r_a + r_p) - r_p = r_a\\)."],
    ["Square root", "v_p = \\sqrt{\\frac{2\\mu\\,r_a}{r_p (r_a + r_p)}}", "At apogee, swap \\(r_a\\) and \\(r_p\\)."]] },
  { id: "period", u: "T:s r:km mu:km^3/s^2", q: "T = 2pi sqrt(r^3/mu)", g: "Orbits", n: "Orbital period", k: "kepler third law time", f: "T = 2\\pi\\sqrt{\\frac{r^3}{\\mu}}", s: [
    ["Once round in a time \\(T\\)", "v = \\frac{2\\pi r}{T}", "Speed is distance over time, and once round is \\(2\\pi r\\)."],
    ["The speed is known", "\\frac{2\\pi r}{T} = \\sqrt{\\frac{\\mu}{r}}", "From Circular orbit speed."],
    ["Solve for \\(T\\)", "T = 2\\pi r\\,\\sqrt{\\frac{r}{\\mu}}", "Swap \\(T\\) with the root. One over a root flips the fraction inside."],
    ["Bring \\(r\\) under the root", "T = 2\\pi\\sqrt{\\frac{r^3}{\\mu}}", "\\(r = \\sqrt{r^2}\\). This is Kepler’s third law: \\(T^2\\) goes with \\(r^3\\)."]] },
  { id: "geo", u: "r:km T:s mu:km^3/s^2", q: "r = (mu T^2/(4 pi^2))^(1/3)", g: "Orbits", n: "Radius from the period", k: "geostationary geo height kepler third law", f: "r = \\sqrt[3]{\\frac{\\mu\\,T^2}{4\\pi^2}}", s: [
    ["Orbital period", "T = 2\\pi\\sqrt{\\frac{r^3}{\\mu}}", "Look up Orbital period for where it comes from."],
    ["Square both sides", "T^2 = 4\\pi^2\\,\\frac{r^3}{\\mu}", "The root goes away."],
    ["Solve for \\(r^3\\)", "r^3 = \\frac{\\mu\\,T^2}{4\\pi^2}", "Times \\(\\mu\\), divided by \\(4\\pi^2\\)."],
    ["Cube root", "r = \\sqrt[3]{\\frac{\\mu\\,T^2}{4\\pi^2}}", "For GEO, \\(T\\) is 86 164 s, one turn of the Earth. That gives 42 164 km from the centre."]] },
  { id: "kepler", u: "M:rad E:rad", q: "M = E - e sin(E)", g: "Orbits", n: "Kepler’s equation", k: "mean eccentric anomaly time position", f: "M = E - e\\sin E", s: [
    ["Equal areas in equal times", "\\frac{A}{\\pi a b} = \\frac{M}{2\\pi}", "\\(A\\) is the area swept since perigee, \\(\\pi a b\\) the whole ellipse. \\(M\\) grows evenly with time."],
    ["Stretch it to a circle", "A = \\frac{b}{a}\\,A_c", "An ellipse is a circle of radius \\(a\\), squashed by \\(\\frac{b}{a}\\)."],
    ["Slice minus triangle", "A_c = \\frac{a^2 E}{2} - \\frac{a^2 e\\sin E}{2}", "The slice is seen from the middle with angle \\(E\\). The Earth is \\(a e\\) away from the middle, so a triangle comes off."],
    ["Put them together", "\\frac{M}{2\\pi} = \\frac{a b\\,(E - e\\sin E)}{2\\pi a b}", "\\(\\frac{b}{a}\\,a^2 = a b\\)."],
    ["Cancel", "M = E - e\\sin E", "Angles in radians. \\(E\\) can’t be brought to one side, so it is found with numbers."]] },
  { id: "newton", q: "", g: "Orbits", n: "Solving Kepler’s equation", k: "newton raphson iteration numerical method", f: "E_{n+1} = E_n - \\frac{E_n - e\\sin E_n - M}{1 - e\\cos E_n}", s: [
    ["Make it zero", "f(E) = E - e\\sin E - M", "The right \\(E\\) makes \\(f\\) zero."],
    ["Its slope", "f'(E) = 1 - e\\cos E", "The derivative of \\(\\sin E\\) is \\(\\cos E\\)."],
    ["Follow the slope to zero", "E_{n+1} = E_n - \\frac{f(E_n)}{f'(E_n)}", "Newton’s method: go down the tangent line to where it crosses zero."],
    ["Put both in", "E_{n+1} = E_n - \\frac{E_n - e\\sin E_n - M}{1 - e\\cos E_n}", "Start with \\(E_0 = M\\). A few rounds are enough for most orbits."]] },
  { id: "hoh1", u: "Δv_1:km/s r_1:km r_2:km mu:km^3/s^2", q: "Δv_1 = sqrt(mu/r_1) (sqrt(2 r_2/(r_1 + r_2)) - 1)", g: "Transfers", n: "Hohmann, first burn", k: "transfer orbit raising delta v perigee", f: "\\Delta v_1 = \\sqrt{\\frac{\\mu}{r_1}}\\left(\\sqrt{\\frac{2 r_2}{r_1 + r_2}} - 1\\right)", s: [
    ["On the low circle", "v_1 = \\sqrt{\\frac{\\mu}{r_1}}", "Circular orbit speed."],
    ["The transfer ellipse", "a = \\frac{r_1 + r_2}{2}", "It touches the low circle at one end and the high circle at the other."],
    ["Speed at its low end", "v_p = \\sqrt{\\mu\\left(\\frac{2}{r_1} - \\frac{1}{a}\\right)}", "Vis-viva with \\(r = r_1\\)."],
    ["Put in \\(a\\)", "v_p = \\sqrt{\\frac{\\mu}{r_1}}\\,\\sqrt{\\frac{2 r_2}{r_1 + r_2}}", "\\(\\frac{2}{r_1} - \\frac{2}{r_1 + r_2} = \\frac{2 r_2}{r_1 (r_1 + r_2)}\\)."],
    ["The burn is the difference", "\\Delta v_1 = \\sqrt{\\frac{\\mu}{r_1}}\\left(\\sqrt{\\frac{2 r_2}{r_1 + r_2}} - 1\\right)", "\\(\\Delta v_1 = v_p - v_1\\), in the direction it already flies."]] },
  { id: "hoh2", u: "Δv_2:km/s r_1:km r_2:km mu:km^3/s^2", q: "Δv_2 = sqrt(mu/r_2) (1 - sqrt(2 r_1/(r_1 + r_2)))", g: "Transfers", n: "Hohmann, second burn", k: "transfer circularize apogee kick delta v", f: "\\Delta v_2 = \\sqrt{\\frac{\\mu}{r_2}}\\left(1 - \\sqrt{\\frac{2 r_1}{r_1 + r_2}}\\right)", s: [
    ["Speed at the high end", "v_a = \\sqrt{\\mu\\left(\\frac{2}{r_2} - \\frac{1}{a}\\right)}", "Vis-viva with \\(r = r_2\\)."],
    ["The transfer ellipse", "a = \\frac{r_1 + r_2}{2}", "Half of the long axis."],
    ["Put in \\(a\\)", "v_a = \\sqrt{\\frac{\\mu}{r_2}}\\,\\sqrt{\\frac{2 r_1}{r_1 + r_2}}", "\\(\\frac{2}{r_2} - \\frac{2}{r_1 + r_2} = \\frac{2 r_1}{r_2 (r_1 + r_2)}\\)."],
    ["Needed on the high circle", "v_2 = \\sqrt{\\frac{\\mu}{r_2}}", "It arrives too slow, so it has to speed up again."],
    ["The burn is the difference", "\\Delta v_2 = \\sqrt{\\frac{\\mu}{r_2}}\\left(1 - \\sqrt{\\frac{2 r_1}{r_1 + r_2}}\\right)", "\\(\\Delta v_2 = v_2 - v_a\\). Without this burn it falls back to the low end."]] },
  { id: "hoht", u: "t:h r_1:km r_2:km mu:km^3/s^2", q: "t = pi sqrt((r_1 + r_2)^3/(8 mu))", g: "Transfers", n: "Hohmann, flight time", k: "transfer time half period", f: "t = \\pi\\sqrt{\\frac{(r_1 + r_2)^3}{8\\mu}}", s: [
    ["Once round the ellipse", "T = 2\\pi\\sqrt{\\frac{a^3}{\\mu}}", "Orbital period, with \\(a\\) in place of \\(r\\)."],
    ["Only half of it is flown", "t = \\pi\\sqrt{\\frac{a^3}{\\mu}}", "From the low end to the high end."],
    ["The transfer ellipse", "a = \\frac{r_1 + r_2}{2}", "Half of the long axis."],
    ["Put in \\(a\\)", "t = \\pi\\sqrt{\\frac{(r_1 + r_2)^3}{8\\mu}}", "\\(2^3 = 8\\)."]] },
  { id: "plane", u: "Δv:km/s v:km/s Δi:°", q: "Δv = 2 v sin(Δi/2)", g: "Transfers", n: "Plane change", k: "inclination change delta v", f: "\\Delta v = 2 v\\sin\\frac{\\Delta i}{2}", s: [
    ["Same speed, new direction", "\\Delta\\mathbf{v} = \\mathbf{v}_2 - \\mathbf{v}_1", "\\(\\mathbf{v}_1\\), \\(\\mathbf{v}_2\\) and the burn make a triangle. Two sides are \\(v\\) long, with \\(\\Delta i\\) between them."],
    ["Cut the triangle in half", "\\sin\\left(\\frac{\\Delta i}{2}\\right) = \\frac{\\Delta v/2}{v}", "That gives a right angle. Half of the burn is opposite to half of the angle."],
    ["Times \\(2v\\)", "\\Delta v = 2 v\\sin\\left(\\frac{\\Delta i}{2}\\right)", "60° costs as much as the whole speed, so it is done where the satellite is slow."]] },
  { id: "comb", u: "Δv:km/s v_1:km/s v_2:km/s Δi:°", q: "Δv = sqrt(v_1^2 + v_2^2 - 2 v_1 v_2 cos(Δi))", g: "Transfers", n: "Speed and plane in one burn", k: "combined maneuver inclination law of cosines", f: "\\Delta v = \\sqrt{v_1^2 + v_2^2 - 2 v_1 v_2\\cos\\Delta i}", s: [
    ["The burn closes a triangle", "\\Delta\\mathbf{v} = \\mathbf{v}_2 - \\mathbf{v}_1", "\\(\\Delta i\\) is the angle between the old and the new direction."],
    ["Dot it with itself", "\\Delta v^2 = \\mathbf{v}_2\\cdot\\mathbf{v}_2 - 2\\,\\mathbf{v}_1\\cdot\\mathbf{v}_2 + \\mathbf{v}_1\\cdot\\mathbf{v}_1", "The length squared is the dot product with itself."],
    ["Lengths and the angle", "\\Delta v^2 = v_1^2 + v_2^2 - 2 v_1 v_2\\cos\\Delta i", "The law of cosines."],
    ["Square root", "\\Delta v = \\sqrt{v_1^2 + v_2^2 - 2 v_1 v_2\\cos\\Delta i}", "One burn is cheaper than two, because one side of a triangle is shorter than the other two together."]] },
  { id: "phase", u: "T_p:min T:min theta:°", q: "T_p = T (1 - theta/(2 pi))", g: "Transfers", n: "Phasing orbit", k: "rendezvous catch up phase angle", f: "T_p = T\\left(1 - \\frac{\\theta}{2\\pi}\\right)", s: [
    ["The other one is \\(\\theta\\) ahead", "t = T\\,\\frac{2\\pi - \\theta}{2\\pi}", "It needs this long to come round to where you are now."],
    ["Be back at the same moment", "T_p = t", "You go once round a slightly smaller orbit and meet it here."],
    ["Put it in", "T_p = T\\left(1 - \\frac{\\theta}{2\\pi}\\right)", "Braking makes the orbit smaller and quicker, so you catch up. Radius from the period gives its size."]] },
  { id: "syn", u: "S:days T_1:days T_2:days", q: "S = T_1 T_2/(T_2 - T_1)", g: "Transfers", n: "Time between launch windows", k: "synodic period planets meeting", f: "S = \\frac{T_1 T_2}{T_2 - T_1}", s: [
    ["How fast each one goes round", "\\omega_1 = \\frac{2\\pi}{T_1},\\quad \\omega_2 = \\frac{2\\pi}{T_2}", "\\(T_1\\) is the inner, faster one."],
    ["One full turn ahead", "\\left(\\frac{2\\pi}{T_1} - \\frac{2\\pi}{T_2}\\right) S = 2\\pi", "Then they stand the same way to each other again."],
    ["Cancel \\(2\\pi\\)", "\\frac{1}{S} = \\frac{1}{T_1} - \\frac{1}{T_2}", "Divide by \\(2\\pi\\) and by \\(S\\)."],
    ["One fraction, turned over", "S = \\frac{T_1 T_2}{T_2 - T_1}", "Earth and Mars: 365 and 687 days give about 780 days."]] },
  { id: "hyp", u: "v:km/s v_inf:km/s r:km mu:km^3/s^2", q: "v = sqrt(v_inf^2 + 2 mu/r)", g: "Transfers", n: "Leaving for another planet", k: "hyperbolic excess speed departure c3 interplanetary", f: "v = \\sqrt{v_\\infty^2 + \\frac{2\\mu}{r}}", s: [
    ["Far away, only speed is left", "\\varepsilon = \\frac{v_\\infty^2}{2}", "\\(\\frac{\\mu}{r}\\) goes to zero. \\(v_\\infty\\) is the speed it still has there."],
    ["Same energy near the Earth", "\\frac{v^2}{2} - \\frac{\\mu}{r} = \\frac{v_\\infty^2}{2}", "From Orbital energy."],
    ["Times 2, bring it over", "v^2 = v_\\infty^2 + \\frac{2\\mu}{r}", "With \\(v_\\infty = 0\\) this is the escape speed."],
    ["Square root", "v = \\sqrt{v_\\infty^2 + \\frac{2\\mu}{r}}", "Low down, a small extra burn gives a big \\(v_\\infty\\)."]] },
  { id: "soi", u: "r_S:km a:km m:kg M:kg", q: "r_S = a (m/M)^(2/5)", g: "Transfers", n: "Sphere of influence", k: "patched conics planet gravity", f: "r_S = a\\left(\\frac{m}{M}\\right)^{2/5}", s: [
    ["Seen from the planet", "\\frac{2 G M r/a^3}{G m/r^2} = \\frac{2 M r^3}{m a^3}", "How much the Sun \\(M\\) disturbs, compared with the pull of the planet \\(m\\). \\(a\\) is the distance between the two."],
    ["Seen from the Sun", "\\frac{G m/r^2}{G M/a^2} = \\frac{m a^2}{M r^2}", "How much the planet disturbs, compared with the pull of the Sun."],
    ["The border is where both are equal", "\\frac{2 M r^3}{m a^3} = \\frac{m a^2}{M r^2}", "Inside, it is better to count from the planet, outside from the Sun."],
    ["Solve for \\(r\\)", "r^5 = \\frac{m^2 a^5}{2 M^2}", "Times \\(r^2\\), then divide."],
    ["Leave out the 2", "r_S = a\\left(\\frac{m}{M}\\right)^{2/5}", "\\(\\sqrt[5]{2}\\) is only 1.15 and the border isn’t sharp. For the Earth it is about 925 000 km."]] },
  { id: "track", q: "", g: "Ground track", n: "Ground track shift", k: "longitude earth rotation westward node", f: "\\Delta\\lambda = \\frac{2\\pi\\,T}{T_E}", s: [
    ["How fast the Earth turns", "\\omega_E = \\frac{2\\pi}{T_E}", "\\(T_E\\) is 86 164 s, one turn measured against the stars."],
    ["During one orbit", "\\Delta\\lambda = \\omega_E\\,T", "The orbit stays where it is and the Earth turns under it, so the track moves west."],
    ["Put in \\(\\omega_E\\)", "\\Delta\\lambda = \\frac{2\\pi\\,T}{T_E}", "For GEO \\(T = T_E\\): a full turn, so it stays over one place."]] },
  { id: "horizon", u: "lambda:° R:km h:km", q: "cos(lambda) = R/(R + h)", g: "Ground track", n: "How far a satellite sees", k: "visibility coverage horizon footprint", f: "\\cos\\lambda = \\frac{R}{R + h}", s: [
    ["Line to the horizon", "\\text{satellite}\\to\\text{horizon}\\ \\perp\\ R", "It only touches the Earth, so it is at a right angle to the radius there."],
    ["A right triangle", "\\cos\\lambda = \\frac{R}{r}", "\\(\\lambda\\) is the angle at the Earth’s centre. \\(R\\) is next to it and \\(r\\) is the long side."],
    ["Distance from the centre", "r = R + h", "\\(h\\) is the height of the satellite."],
    ["Put it in", "\\cos\\lambda = \\frac{R}{R + h}", "Ground stations need the satellite some degrees above the horizon, so they really see less."]] },
  { id: "node", q: "", g: "Perturbations", n: "Node drift from J2", k: "oblateness raan regression sun synchronous", f: "\\dot{\\Omega} = -\\frac{3}{2}\\,n J_2\\left(\\frac{R}{a(1-e^2)}\\right)^2\\cos i", s: [
    ["The Earth is thicker at the equator", "U = \\frac{\\mu J_2 R^2}{2 r^3}\\left(1 - 3\\sin^2 i\\,\\sin^2 u\\right)", "The extra pull of the bulge. \\(u\\) is the angle along the orbit from the equator."],
    ["Average over one orbit", "\\bar{U} = \\frac{\\mu J_2 R^2}{4 a^3 (1-e^2)^{3/2}}\\left(2 - 3\\sin^2 i\\right)", "What goes back and forth cancels. What is left keeps adding up."],
    ["How that turns the orbit", "\\dot{\\Omega} = \\frac{1}{n a^2\\sqrt{1-e^2}\\,\\sin i}\\,\\frac{\\partial\\bar{U}}{\\partial i}", "One of Lagrange’s planetary equations."],
    ["Take the derivative", "\\frac{\\partial\\bar{U}}{\\partial i} = -\\frac{3\\mu J_2 R^2}{2 a^3 (1-e^2)^{3/2}}\\sin i\\cos i", "The derivative of \\(\\sin^2 i\\) is \\(2\\sin i\\cos i\\)."],
    ["Put it in, with \\(\\mu = n^2 a^3\\)", "\\dot{\\Omega} = -\\frac{3}{2}\\,n J_2\\left(\\frac{R}{a(1-e^2)}\\right)^2\\cos i", "Zero over the poles, \\(i = 90°\\). Above 90° it drifts east, which sun-synchronous orbits use."]] },
  { id: "drag", q: "", g: "Perturbations", n: "Orbit decay from drag", k: "atmosphere air lifetime leo", f: "\\frac{da}{dt} = -\\rho\\,\\frac{C_D A}{m}\\sqrt{\\mu a}", s: [
    ["Drag", "a_D = \\frac{1}{2}\\rho v^2\\,\\frac{C_D A}{m}", "The slowing down from the thin air. \\(\\rho\\) is its density."],
    ["Energy it takes away", "\\frac{d\\varepsilon}{dt} = -a_D\\,v", "Force times speed is power, here for each kilogram."],
    ["Energy of the orbit", "\\frac{d\\varepsilon}{dt} = \\frac{\\mu}{2 a^2}\\,\\frac{da}{dt}", "The derivative of \\(-\\frac{\\mu}{2a}\\), from Energy from the size."],
    ["Set them equal", "\\frac{da}{dt} = -\\rho\\,\\frac{C_D A}{m}\\,\\frac{a^2 v^3}{\\mu}", "Put in \\(a_D\\), then times \\(\\frac{2a^2}{\\mu}\\)."],
    ["Nearly a circle", "\\frac{da}{dt} = -\\rho\\,\\frac{C_D A}{m}\\sqrt{\\mu a}", "\\(v = \\sqrt{\\mu/a}\\), so \\(v^3 = (\\mu/a)^{3/2}\\)."]] },
  { id: "temp", u: "T:K S:W/m^2 sigma:W/m^2/K^4", q: "T = (alpha S/(4 varepsilon sigma))^(1/4)", g: "Heat", n: "Satellite temperature", k: "thermal equilibrium sun radiation", f: "T = \\sqrt[4]{\\frac{\\alpha S}{4\\,\\varepsilon\\,\\sigma}}", s: [
    ["Heat in = heat out", "\\alpha S\\,\\pi R^2 = \\varepsilon\\sigma T^4\\,4\\pi R^2", "Sunlight hits only the round shadow \\(\\pi R^2\\). Heat leaves from the whole surface \\(4\\pi R^2\\)."],
    ["Cancel \\(\\pi R^2\\)", "\\alpha S = 4\\,\\varepsilon\\,\\sigma\\,T^4", "The size doesn’t matter."],
    ["Fourth root", "T = \\sqrt[4]{\\frac{\\alpha S}{4\\,\\varepsilon\\,\\sigma}}", "Only the paint matters: \\(\\alpha/\\varepsilon\\)."]] },
  { id: "fspl", u: "d:km lambda:m", q: "L = (4pi d/lambda)^2", g: "Communications", n: "Free-space loss", k: "path link budget antenna signal friis", f: "L = \\left(\\frac{4\\pi d}{\\lambda}\\right)^2", s: [
    ["Power spreads over a ball", "S = \\frac{P_t}{4\\pi d^2}", "At a distance \\(d\\) the same power covers the whole surface \\(4\\pi d^2\\)."],
    ["What a simple antenna catches", "A = \\frac{\\lambda^2}{4\\pi}", "The area an antenna without any gain works with. It comes from antenna theory."],
    ["Received power", "P_r = S A = P_t\\left(\\frac{\\lambda}{4\\pi d}\\right)^2", "Power per area times area."],
    ["Sent over received", "L = \\frac{P_t}{P_r} = \\left(\\frac{4\\pi d}{\\lambda}\\right)^2", "Twice as far is four times the loss, or 6 dB."]] },
  { id: "gain", u: "D:m lambda:m", q: "G = eta (pi D/lambda)^2", g: "Communications", n: "Dish gain", k: "antenna parabolic directivity", f: "G = \\eta\\left(\\frac{\\pi D}{\\lambda}\\right)^2", s: [
    ["Area that really works", "A = \\eta\\,\\frac{\\pi D^2}{4}", "\\(\\eta\\) is the part of the dish that is used well, often 0.55 to 0.7."],
    ["Gain from the area", "G = \\frac{4\\pi A}{\\lambda^2}", "Compared with a simple antenna, which works with \\(\\frac{\\lambda^2}{4\\pi}\\)."],
    ["Put in \\(A\\)", "G = \\eta\\left(\\frac{\\pi D}{\\lambda}\\right)^2", "Twice the dish or half the wavelength is four times the gain."]] },
  { id: "link", u: "P_r:W P_t:W lambda:m d:km", q: "P_r = P_t G_t G_r (lambda/(4 pi d))^2", g: "Communications", n: "Link budget", k: "friis received power antenna gain", f: "P_r = P_t G_t G_r\\left(\\frac{\\lambda}{4\\pi d}\\right)^2", s: [
    ["Power for each square metre", "S = \\frac{P_t G_t}{4\\pi d^2}", "It spreads over a ball. The sending dish makes it stronger in one direction."],
    ["What the other dish catches", "A = \\frac{G_r\\lambda^2}{4\\pi}", "From Dish gain, solved for the area."],
    ["Power per area times area", "P_r = S A", ""],
    ["Put both in", "P_r = P_t G_t G_r\\left(\\frac{\\lambda}{4\\pi d}\\right)^2", "Rain, air and pointing take some more off."]] },
  { id: "ebn", u: "P_r:W k_B:J/K T:K R_b:bit/s", q: "x_b = P_r/(k_B T R_b)", g: "Communications", n: "Signal to noise per bit", k: "eb/n0 ebno energy noise data rate", f: "x_b = \\frac{E_b}{N_0} = \\frac{P_r}{k_B T R_b}", s: [
    ["Energy of one bit", "E_b = \\frac{P_r}{R_b}", "Energy per second over bits per second."],
    ["Noise", "N_0 = k_B T", "Everything warm makes noise. \\(T\\) is the noise temperature of the receiver."],
    ["Compare them", "x_b = \\frac{E_b}{N_0}", "\\(x_b\\) is only a short name for it."],
    ["Put both in", "x_b = \\frac{P_r}{k_B T R_b}", "Sending slower makes every bit stronger."]] },
  { id: "slant", u: "d:km r:km R:km E:°", q: "d = sqrt(r^2 - R^2 cos(E)^2) - R sin(E)", g: "Communications", n: "Distance to the satellite", k: "slant range elevation ground station", f: "d = \\sqrt{r^2 - R^2\\cos^2 E} - R\\sin E", s: [
    ["Triangle with the Earth’s centre", "r^2 = R^2 + d^2 + 2 R d\\sin E", "The law of cosines. The angle at the station is \\(90° + E\\), and \\(\\cos(90° + E) = -\\sin E\\)."],
    ["Quadratic in \\(d\\)", "d^2 + 2 R d\\sin E + R^2 - r^2 = 0", "\\(E\\) is how high the satellite stands over the horizon."],
    ["Quadratic formula", "d = -R\\sin E + \\sqrt{R^2\\sin^2 E - R^2 + r^2}", "Only the plus gives a distance above zero."],
    ["\\(1 - \\sin^2 E = \\cos^2 E\\)", "d = \\sqrt{r^2 - R^2\\cos^2 E} - R\\sin E", "Right overhead this is \\(r - R\\), the height."]] },
  { id: "db", u: "P_1:W P_2:W", q: "L = 10 log(P_1/P_2)", g: "Communications", n: "Decibels", k: "db logarithm ratio gain loss", f: "L = 10\\log\\frac{P_1}{P_2}", s: [
    ["The ratio as a power of ten", "\\frac{P_1}{P_2} = 10^{b}", "\\(b\\) counts in bel."],
    ["Take \\(\\log\\)", "b = \\log\\left(\\frac{P_1}{P_2}\\right)", "\\(\\log\\) undoes the power of ten."],
    ["One bel is ten decibels", "L = 10\\log\\left(\\frac{P_1}{P_2}\\right)", "Twice the power is 3 dB, ten times is 10 dB. Multiplying becomes adding."]] },
  { id: "eclipse", u: "T_e:min T:min R:km r:km", q: "T_e = T/pi asin(R/r)", g: "Power", n: "Time in the shadow", k: "eclipse duration umbra", f: "T_e = \\frac{T}{\\pi}\\arcsin\\frac{R}{r}", s: [
    ["Where the shadow starts", "\\sin\\left(\\beta\\right) = \\frac{R}{r}", "Behind the Earth the shadow is as wide as the Earth."],
    ["Part of the orbit", "\\frac{T_e}{T} = \\frac{2\\beta}{2\\pi}", "From \\(-\\beta\\) to \\(+\\beta\\), out of a full turn."],
    ["Put in \\(\\beta\\)", "T_e = \\frac{T}{\\pi}\\arcsin\\left(\\frac{R}{r}\\right)", "This is the longest one, when the Sun is in the plane of the orbit."]] },
  { id: "cells", u: "P:W S:W/m^2 A:m^2 theta:°", q: "P = eta S A cos(theta)", g: "Power", n: "Power from solar cells", k: "solar array panel efficiency", f: "P = \\eta\\,S A\\cos\\theta", s: [
    ["Area the Sun sees", "A_s = A\\cos\\theta", "\\(\\theta\\) is the angle between the Sun and straight onto the panel."],
    ["Sunlight on it", "P_s = S A_s", "\\(S\\) is about 1361 W on each square metre near the Earth."],
    ["Only a part becomes power", "P = \\eta\\,S A\\cos\\theta", "\\(\\eta\\) is the efficiency, about 0.3 for good space cells."]] },
  { id: "array", u: "P_s:W P_e:W T_e:min P_d:W T_d:min", q: "P_s = (P_e T_e/x_e + P_d T_d/x_d)/T_d", g: "Power", n: "Solar power needed", k: "array sizing eclipse daylight battery", f: "P_s = \\frac{\\frac{P_e T_e}{x_e} + \\frac{P_d T_d}{x_d}}{T_d}", s: [
    ["Energy for the shadow", "E_1 = \\frac{P_e T_e}{x_e}", "It goes through the battery. \\(x_e\\) is the part that comes out again, about 0.6."],
    ["Energy for the daylight", "E_2 = \\frac{P_d T_d}{x_d}", "Straight from the panels. \\(x_d\\) is about 0.8."],
    ["All of it is made in daylight", "P_s T_d = E_1 + E_2", ""],
    ["Divide by \\(T_d\\)", "P_s = \\frac{\\frac{P_e T_e}{x_e} + \\frac{P_d T_d}{x_d}}{T_d}", "More than the satellite uses, because the battery is charged at the same time."]] },
  { id: "battery", u: "C:Wh P_e:W T_e:min", q: "C = P_e T_e/(D eta)", g: "Power", n: "Battery size", k: "capacity depth of discharge dod", f: "C = \\frac{P_e T_e}{D\\,\\eta}", s: [
    ["Energy for the shadow", "E_1 = P_e T_e", "Power times time."],
    ["Some is lost on the way", "E_2 = \\frac{E_1}{\\eta}", "\\(\\eta\\) is the part that arrives, about 0.9."],
    ["Never use it all", "C = \\frac{E_2}{D}", "\\(D\\) is the depth of discharge. A small one, like 0.3, makes the battery last for years."],
    ["Put it together", "C = \\frac{P_e T_e}{D\\,\\eta}", ""]] },
  { id: "age", u: "P_L:W P_0:W", q: "P_L = P_0 (1 - x)^L", g: "Power", n: "Old solar cells", k: "degradation end of life eol bol", f: "P_L = P_0\\,(1 - x)^L", s: [
    ["After one year", "P_1 = P_0\\,(1 - x)", "\\(x\\) is the part lost every year, about 0.03 in low orbits."],
    ["After two", "P_2 = P_0\\,(1 - x)^2", "The second year takes its part of what is left."],
    ["After \\(L\\) years", "P_L = P_0\\,(1 - x)^L", "Panels are built big enough for the last year, not the first."]] },
  { id: "wheel", u: "omega:rad/s I_w:kg*m^2 omega_w:rpm I:kg*m^2", q: "omega = I_w omega_w/I", g: "Attitude", n: "Turning with a wheel", k: "reaction wheel angular momentum spin", f: "\\omega = \\frac{I_w\\omega_w}{I}", s: [
    ["Nothing turns at the start", "I\\omega - I_w\\omega_w = 0", "No torque from outside, so the total stays zero. The satellite turns against the wheel."],
    ["Bring it over", "I\\omega = I_w\\omega_w", "What the wheel gets, the satellite gets the other way."],
    ["Divide by \\(I\\)", "\\omega = \\frac{I_w\\omega_w}{I}", "A small wheel has to turn fast to turn a big satellite slowly."]] },
  { id: "slew", u: "T:N*m theta:° I:kg*m^2 t:s", q: "T = 4 theta I/t^2", g: "Attitude", n: "Torque for a turn", k: "slew maneuver bang bang reaction wheel", f: "T = \\frac{4\\theta I}{t^2}", s: [
    ["Push for half the time", "\\frac{\\theta}{2} = \\frac{1}{2}\\alpha\\left(\\frac{t}{2}\\right)^2", "Then brake just as hard. Each half turns it by \\(\\frac{\\theta}{2}\\)."],
    ["Solve for \\(\\alpha\\)", "\\alpha = \\frac{4\\theta}{t^2}", "How fast the turning speeds up."],
    ["Torque", "T = I\\alpha", "Like force is mass times acceleration."],
    ["Put in \\(\\alpha\\)", "T = \\frac{4\\theta I}{t^2}", "\\(\\theta\\) in radians. Half the time needs four times the torque."]] },
  { id: "grav", u: "T:N*m mu:km^3/s^2 r:km I_z:kg*m^2 I_y:kg*m^2 theta:°", q: "T = 3 mu/(2 r^3) (I_z - I_y) sin(2 theta)", g: "Attitude", n: "Gravity gradient torque", k: "disturbance torque stabilization inertia", f: "T = \\frac{3\\mu}{2 r^3}\\,(I_z - I_y)\\sin 2\\theta", s: [
    ["Think of a stick with two weights", "I = 2 m l^2", "Each \\(m\\) is \\(l\\) from the middle. \\(\\theta\\) is the angle to the line down to the Earth."],
    ["The low end is pulled harder", "F = \\frac{3\\mu\\,m\\,l\\cos\\theta}{r^3}", "Only this difference turns the stick. The rest pulls on both ends the same way."],
    ["Both ends turn it", "T = 2 F l\\sin\\theta", "Force times its arm \\(l\\sin\\theta\\)."],
    ["Put in \\(F\\) and \\(I\\)", "T = \\frac{3\\mu}{r^3}\\,I\\sin\\theta\\cos\\theta", "\\(2 m l^2 = I\\)."],
    ["Double angle", "T = \\frac{3\\mu}{2 r^3}\\,I\\sin\\left(2\\theta\\right)", "\\(2\\sin\\theta\\cos\\theta = \\sin 2\\theta\\)."],
    ["A real satellite", "T = \\frac{3\\mu}{2 r^3}\\,(I_z - I_y)\\sin\\left(2\\theta\\right)", "Only the difference between its long and its short side counts. A ball isn’t turned at all."]] },
  { id: "press", u: "F:N S:W/m^2 A:m^2 c_0:m/s", q: "F = S A (1 + q)/c_0", g: "Attitude", n: "Push of the sunlight", k: "solar radiation pressure disturbance sail", f: "F = \\frac{S A\\,(1 + q)}{c_0}", s: [
    ["Light carries momentum", "p = \\frac{E}{c_0}", "Energy over the speed of light \\(c_0\\)."],
    ["Black surface", "F_1 = \\frac{S A}{c_0}", "\\(S A\\) is the energy that arrives every second."],
    ["What bounces back pushes again", "F_2 = q\\,\\frac{S A}{c_0}", "\\(q\\) is 0 for black and 1 for a mirror."],
    ["Add both", "F = \\frac{S A\\,(1 + q)}{c_0}", "Tiny, but it never stops. If it pushes beside the centre of mass, the satellite turns."]] }
];
StepsLibrary.names = {"Δv":"change of speed","Δi":"change of angle","c_e":"exhaust speed","m_i":"mass at the start","m_f":"mass at the end","m_p":"propellant","I_sp":"specific impulse","g_0":"gravity on Earth","m_dot":"mass flow","v_e":"exhaust speed","p_e":"pressure at the exit","p_a":"pressure outside","p_c":"chamber pressure","A_e":"exit area","T_c":"chamber temperature","gamma":"heat capacity ratio","mu":"gravity of the planet","r":"distance from the centre","a":"half the long axis","e":"eccentricity","varepsilon":"energy per kilogram","v":"speed","v_esc":"escape speed","v_p":"speed at perigee","r_p":"perigee","r_a":"apogee","p":"width of the orbit","theta":"angle from perigee","T":"period","E":"eccentric anomaly","M":"mean anomaly","lambda":"wavelength","R":"Earth’s radius","h":"height","alpha":"absorbs","sigma":"Stefan-Boltzmann","S":"sunlight","d":"distance","L":"loss","r_1":"low orbit","r_2":"high orbit","t":"time","v_inf":"speed far away","G":"gain","eta":"efficiency","P_r":"received power","P_t":"sent power","G_t":"gain, sending","G_r":"gain, receiving","k_B":"Boltzmann","R_b":"data rate","x_b":"Eb/N0","I":"inertia","I_w":"inertia of the wheel","omega":"turning speed","omega_w":"speed of the wheel","F":"force","A":"area","c_0":"speed of light","T_e":"time in the shadow","T_d":"time in daylight","P_e":"power in the shadow","P_d":"power in daylight","P_s":"solar power","x_e":"part that arrives, shadow","x_d":"part that arrives, daylight","C":"capacity","P":"power","P_0":"power when new","P_L":"power at the end","D":"dish size","m":"mass","c_1":"exhaust speed, stage 1","c_2":"exhaust speed, stage 2","g":"gravity"};
StepsLibrary.own = {"nozzle":{"R":"gas constant"},"stage":{"m_1":"stage 1 full","m_2":"stage 1 empty","m_3":"stage 2 full","m_4":"stage 2 empty"},"climb":{"t":"burn time"},"geo":{"T":"period"},"horizon":{"lambda":"angle at the centre"},"temp":{"T":"temperature","varepsilon":"gives off"},"soi":{"r_S":"border","a":"distance to the Sun","m":"planet","M":"Sun"},"phase":{"T_p":"time once round, new orbit","T":"period now","theta":"how far ahead"},"syn":{"S":"time between two","T_1":"period, inner","T_2":"period, outer"},"comb":{"v_1":"speed before","v_2":"speed after"},"ebn":{"T":"noise temperature"},"slant":{"E":"height over the horizon"},"db":{"P_1":"power","P_2":"compared with","L":"in dB"},"slew":{"T":"torque","theta":"turn","t":"time"},"grav":{"T":"torque","theta":"angle to straight down","I_z":"inertia, long side","I_y":"inertia, short side"},"press":{"q":"bounces back"},"cells":{"theta":"angle to the Sun"},"battery":{"D":"part that is used"},"age":{"x":"lost each year","L":"years"},"hoh1":{"Δv_1":"first burn"},"hoh2":{"Δv_2":"second burn"},"hoht":{"t":"flight time"},"isp":{"c_e":"exhaust speed"},"circ":{},"thrust":{"F":"thrust"}};
StepsLibrary.valid = {"rocket":"no gravity, no drag","climb":"straight up, no drag","nozzle":"ideal gas, no friction","circ":"circle","period":"circle","geo":"circle","energya":"ellipse","kepler":"ellipse, radians","twobody":"only two bodies","horizon":"round Earth","node":"only J2","drag":"nearly a circle","temp":"ball in the Sun, no Earth heat","fspl":"far apart, no air","hoh1":"two circles, same plane","hoh2":"two circles, same plane","hoht":"two circles, same plane","plane":"speed stays the same","phase":"circle","syn":"circles, same plane","link":"far apart, no rain","eclipse":"circle, Sun in its plane","slew":"starts and ends still","grav":"small satellite","stage":"no gravity, no drag","prop":"no gravity, no drag"};
StepsLibrary.alias = {"Δv":["ΔV"],"c_e":["v_e","v_ex","u_e","V_e","c","w"],"m_i":["m_0","M_0","m_1","M_i","M_1"],"m_f":["m_1","m_2","M_f","M_1","M_2"],"g_0":["g"],"I_sp":["I"],"v_e":["u_e","V_e","c_e"],"p_a":["p_0","p_amb"],"p_c":["p_0"],"T_c":["T_0"],"gamma":["kappa","k"],"varepsilon":["epsilon","E","xi"],"r":["a","R"],"v_esc":["v_e","v_2","v"],"v":["v_c","V"],"theta":["nu","f","phi"],"T":["P","tau"],"r_p":["r_1"],"r_a":["r_2"],"r_1":["r_p","r_A"],"r_2":["r_a","r_B"],"lambda":["psi","theta"],"Δi":["theta","i","alpha"],"eta":["e_a","k"]};
if (typeof module !== "undefined") module.exports = StepsLibrary;
