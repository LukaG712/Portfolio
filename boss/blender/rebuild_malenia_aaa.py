import bpy
import bmesh
import math
import os
import random
import numpy as np
from mathutils import Vector, Matrix, Euler

OUT_DIR = r"c:\Users\gosse\Documents\workbench\websites\portfolio\boss\blender"
TEX_DIR = os.path.join(OUT_DIR, "_tex_malenia_v3")
os.makedirs(TEX_DIR, exist_ok=True)
BLEND_PATH = os.path.join(OUT_DIR, "malenia.blend")
GLB_PATH = r"c:\Users\gosse\Documents\workbench\websites\portfolio\boss\models\malenia.glb"


def clear_scene():
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for mesh in list(bpy.data.meshes):
        bpy.data.meshes.remove(mesh, do_unlink=True)
    for mat in list(bpy.data.materials):
        bpy.data.materials.remove(mat, do_unlink=True)
    for img in list(bpy.data.images):
        bpy.data.images.remove(img, do_unlink=True)
    for cam in list(bpy.data.cameras):
        bpy.data.cameras.remove(cam, do_unlink=True)
    for lt in list(bpy.data.lights):
        bpy.data.lights.remove(lt, do_unlink=True)


# ---------------------------------------------------------------------------
# True Smooth Multi-Octave Organic Value Noise (ZERO plaid/grid artifacts!)
# ---------------------------------------------------------------------------
def _smooth_grid_noise(H, W, gh, gw, rng):
    """Generates tileable bilinear-interpolated smoothstep value noise."""
    grid = rng.rand(gh, gw).astype(np.float32)
    ys = np.linspace(0, gh, H, endpoint=False, dtype=np.float32)
    xs = np.linspace(0, gw, W, endpoint=False, dtype=np.float32)
    y0 = np.floor(ys).astype(np.int32) % gh
    x0 = np.floor(xs).astype(np.int32) % gw
    y1 = (y0 + 1) % gh
    x1 = (x0 + 1) % gw
    fy = ys - np.floor(ys)
    fx = xs - np.floor(xs)
    # Quintic smoothstep for silk-smooth organic gradients
    sy = fy * fy * fy * (fy * (fy * 6 - 15) + 10)
    sx = fx * fx * fx * (fx * (fx * 6 - 15) + 10)
    sy = sy[:, None]
    sx = sx[None, :]
    c00 = grid[y0[:, None], x0[None, :]]
    c10 = grid[y0[:, None], x1[None, :]]
    c01 = grid[y1[:, None], x0[None, :]]
    c11 = grid[y1[:, None], x1[None, :]]
    top = c00 * (1.0 - sx) + c10 * sx
    bot = c01 * (1.0 - sx) + c11 * sx
    return top * (1.0 - sy) + bot * sy


def organic_fbm(H, W, base_freq=4, octaves=5, persistence=0.52, seed=0):
    rng = np.random.RandomState(seed)
    out = np.zeros((H, W), dtype=np.float32)
    amp = 1.0
    total_amp = 0.0
    f = base_freq
    for _ in range(octaves):
        out += amp * _smooth_grid_noise(H, W, max(2, f), max(2, f), rng)
        total_amp += amp
        amp *= persistence
        f = min(H // 2, f * 2)
    out /= max(1e-5, total_amp)
    mn, mx = out.min(), out.max()
    return (out - mn) / max(1e-5, mx - mn)


def save_and_pack_rgba(name, rgba_arr):
    h, w, _ = rgba_arr.shape
    img = bpy.data.images.new(name, width=w, height=h, alpha=True)
    # Flip vertically for Blender UV bottom-up convention
    flat = np.clip(rgba_arr, 0.0, 1.0).astype(np.float32).ravel()
    img.pixels.foreach_set(flat)
    fp = os.path.join(TEX_DIR, f"{name}.png")
    img.filepath_raw = fp
    img.file_format = "PNG"
    img.save()
    img.pack()
    return img


def make_pbr_material(name, base_img, rough_img=None, bump_img=None, emissive_img=None,
                      metallic=0.0, roughness=0.45, bump_strength=0.22,
                      emissive_strength=0.0, double_sided=False, alpha_clip=False):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = not double_sided
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tex_base = nt.nodes.new("ShaderNodeTexImage")
    tex_base.image = base_img
    nt.links.new(tex_base.outputs["Color"], bsdf.inputs["Base Color"])

    if alpha_clip:
        nt.links.new(tex_base.outputs["Alpha"], bsdf.inputs["Alpha"])
        # Blender 5 / glTF MASK alpha cutoff
        if hasattr(mat, "blend_method"):
            mat.blend_method = "CLIP"
        if hasattr(mat, "alpha_threshold"):
            mat.alpha_threshold = 0.45

    if rough_img is not None:
        tex_r = nt.nodes.new("ShaderNodeTexImage")
        tex_r.image = rough_img
        rough_img.colorspace_settings.name = "Non-Color"
        nt.links.new(tex_r.outputs["Color"], bsdf.inputs["Roughness"])

    if bump_img is not None:
        tex_b = nt.nodes.new("ShaderNodeTexImage")
        tex_b.image = bump_img
        bump_img.colorspace_settings.name = "Non-Color"
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = bump_strength
        bump.inputs["Distance"].default_value = 0.012
        nt.links.new(tex_b.outputs["Color"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    if emissive_img is not None and emissive_strength > 0.0:
        tex_e = nt.nodes.new("ShaderNodeTexImage")
        tex_e.image = emissive_img
        nt.links.new(tex_e.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = emissive_strength

    return mat


def generate_textures_and_materials():
    S = 512
    u = np.linspace(0, 1, S, dtype=np.float32)
    v = np.linspace(0, 1, S, dtype=np.float32)
    U, V = np.meshgrid(u, v)

    # 1. Polished Unalloyed Gold Prosthetic (warm gleaming gilded brass-gold like screenshot!)
    ng1 = organic_fbm(S, S, 4, 5, 0.55, seed=11)
    ng2 = organic_fbm(S, S, 16, 4, 0.5, seed=12)
    # Subtle antique patina & engraved filigree bands
    band = np.exp(-((np.mod(V * 6.0, 1.0) - 0.5) / 0.06) ** 2) * 0.25
    gold_r = 0.88 - 0.14 * ng1 + 0.05 * band
    gold_g = 0.72 - 0.13 * ng1 + 0.04 * band
    gold_b = 0.30 - 0.09 * ng1 + 0.02 * band
    gold_rgba = np.stack([gold_r, gold_g, gold_b, np.ones_like(U)], axis=-1)
    gold_rough = np.clip(0.16 + 0.18 * ng1 + 0.06 * ng2, 0.11, 0.38)
    gold_rough_rgba = np.stack([gold_rough, gold_rough, gold_rough, np.ones_like(U)], axis=-1)
    gold_bump = np.clip(0.5 + 0.22 * band + 0.14 * (ng2 - 0.5), 0, 1)
    gold_bump_rgba = np.stack([gold_bump, gold_bump, gold_bump, np.ones_like(U)], axis=-1)
    mat_gold = make_pbr_material(
        "Mat_UnalloyedGold",
        save_and_pack_rgba("malenia_gold_base", gold_rgba),
        rough_img=save_and_pack_rgba("malenia_gold_rough", gold_rough_rgba),
        bump_img=save_and_pack_rgba("malenia_gold_bump", gold_bump_rgba),
        metallic=0.95, roughness=0.20, bump_strength=0.22
    )

    # 2. Antique Tarnished Gold (for Phase 1 Valkyrie Winged Helm & Belt)
    br_rgba = np.stack([gold_r * 0.86, gold_g * 0.80, gold_b * 0.74, np.ones_like(U)], axis=-1)
    mat_helm_gold = make_pbr_material(
        "Mat_HelmGold",
        save_and_pack_rgba("malenia_helm_base", br_rgba),
        rough_img=save_and_pack_rgba("malenia_helm_rough", gold_rough_rgba),
        bump_img=save_and_pack_rgba("malenia_helm_bump", gold_bump_rgba),
        metallic=0.92, roughness=0.25, bump_strength=0.26
    )

    # 3. Goddess of Rot Pale Porcelain-Ivory Skin + Delicate Organic Golden-Coral Fungal Lace!
    ns1 = organic_fbm(S, S, 4, 5, 0.55, seed=21)
    ns2 = organic_fbm(S, S, 12, 4, 0.55, seed=22)
    ns3 = organic_fbm(S, S, 32, 3, 0.50, seed=23)
    # Soft natural peach-ivory demigod porcelain skin (smooth, NOT grid-like!)
    skin_r = 0.86 - 0.06 * ns1 + 0.02 * ns2
    skin_g = 0.74 - 0.07 * ns1 + 0.02 * ns2
    skin_b = 0.69 - 0.06 * ns1

    # Organic creeping golden-ochre & pale-coral rot filigree (artistically placed across chest & hips like reference!)
    vein = np.clip(1.0 - np.abs(ns2 - 0.5) * 6.5, 0.0, 1.0)
    chest_zone = np.exp(-((V - 0.64) / 0.14) ** 2)
    hip_zone = np.exp(-((V - 0.20) / 0.15) ** 2)
    rot_lace = np.clip((chest_zone * 0.88 + hip_zone * 0.95) * (0.45 + 0.55 * ns3) + vein * 0.28 * ns1, 0.0, 1.0)
    rot_lace = np.clip((rot_lace - 0.28) * 1.85, 0.0, 1.0)

    # Warm pale-gold & dusty-coral fungal lace colors (matches the exact screenshot!)
    skin_r = skin_r * (1.0 - rot_lace) + (0.76 - 0.12 * ns3) * rot_lace
    skin_g = skin_g * (1.0 - rot_lace) + (0.58 - 0.14 * ns3) * rot_lace
    skin_b = skin_b * (1.0 - rot_lace) + (0.42 - 0.10 * ns3) * rot_lace

    skin_rgba = np.stack([skin_r, skin_g, skin_b, np.ones_like(U)], axis=-1)
    skin_rough = np.clip(0.42 + 0.34 * rot_lace + 0.05 * ns2, 0.36, 0.82)
    skin_rough_rgba = np.stack([skin_rough, skin_rough, skin_rough, np.ones_like(U)], axis=-1)
    skin_bump = np.clip(0.5 + 0.32 * rot_lace * (ns3 - 0.3), 0, 1)
    skin_bump_rgba = np.stack([skin_bump, skin_bump, skin_bump, np.ones_like(U)], axis=-1)
    mat_skin_rot = make_pbr_material(
        "Mat_GoddessSkinRot",
        save_and_pack_rgba("malenia_skin_rot_base", skin_rgba),
        rough_img=save_and_pack_rgba("malenia_skin_rot_rough", skin_rough_rgba),
        bump_img=save_and_pack_rgba("malenia_skin_rot_bump", skin_bump_rgba),
        metallic=0.02, roughness=0.48, bump_strength=0.18
    )

    # 3b. Sculpted Goddess Face Texture (aligned to front -Y at U=0.25: shadowed rot eyes, delicate nose & lips!)
    nf = organic_fbm(S, S, 6, 4, 0.5, seed=25)
    # Cylindrical UV: front (-Y) is U = 0.25!
    du = np.abs(U - 0.25)
    du = np.minimum(du, 1.0 - du)
    # Subtle crimson Scarlet Rot scarring across upper cheeks & eyes (iconic Malenia look!)
    eye_l = np.exp(-(((U - 0.215) / 0.018) ** 2 + ((V - 0.55) / 0.024) ** 2))
    eye_r = np.exp(-(((U - 0.285) / 0.018) ** 2 + ((V - 0.55) / 0.024) ** 2))
    rot_bridge = np.exp(-((du / 0.065) ** 2 + ((V - 0.56) / 0.055) ** 2)) * (0.45 + 0.55 * nf)
    lips = np.exp(-((du / 0.024) ** 2 + ((V - 0.34) / 0.014) ** 2))
    nose_sh = np.exp(-((du / 0.012) ** 2 + ((V - 0.46) / 0.065) ** 2)) * 0.14

    fr = 0.87 - 0.04 * nf - nose_sh * 0.35
    fg = 0.75 - 0.05 * nf - nose_sh * 0.45
    fb = 0.70 - 0.04 * nf - nose_sh * 0.45
    # Apply delicate golden-crimson rot scarring over eye sockets & bridge
    fr = fr * (1 - rot_bridge * 0.52) + 0.54 * (rot_bridge * 0.52)
    fg = fg * (1 - rot_bridge * 0.52) + 0.26 * (rot_bridge * 0.52)
    fb = fb * (1 - rot_bridge * 0.52) + 0.22 * (rot_bridge * 0.52)
    # Dark shadowed eye hollows
    eyes = np.clip(eye_l + eye_r, 0, 1) * 0.72
    fr = fr * (1 - eyes) + 0.22 * eyes
    fg = fg * (1 - eyes) + 0.08 * eyes
    fb = fb * (1 - eyes) + 0.08 * eyes
    # Subtle muted rose lips
    fr = fr * (1 - lips * 0.45) + 0.66 * (lips * 0.45)
    fg = fg * (1 - lips * 0.45) + 0.38 * (lips * 0.45)
    fb = fb * (1 - lips * 0.45) + 0.38 * (lips * 0.45)
    face_rgba = np.stack([fr, fg, fb, np.ones_like(U)], axis=-1)
    mat_face = make_pbr_material(
        "Mat_GoddessFace",
        save_and_pack_rgba("malenia_face_base", face_rgba),
        metallic=0.0, roughness=0.44
    )

    # 3c. Right Thigh & Left Forearm (smooth pale flesh transitioning smoothly into dark-crimson rot crust near lower end V->0!)
    nl1 = organic_fbm(S, S, 6, 5, 0.55, seed=27)
    # V=0 is bottom (knee/wrist), V=1 is top (hip/elbow)
    rot_grad = np.clip((0.36 - V) * 2.8 + (nl1 - 0.45) * 1.15, 0.0, 1.0)
    lr = 0.84 * (1.0 - rot_grad) + (0.26 + 0.12 * nl1) * rot_grad
    lg = 0.71 * (1.0 - rot_grad) + (0.09 + 0.05 * nl1) * rot_grad
    lb = 0.66 * (1.0 - rot_grad) + (0.09 + 0.04 * nl1) * rot_grad
    limb_rgba = np.stack([lr, lg, lb, np.ones_like(U)], axis=-1)
    limb_bump = np.clip(0.5 + 0.35 * rot_grad * (nl1 - 0.3), 0, 1)
    limb_bump_rgba = np.stack([limb_bump, limb_bump, limb_bump, np.ones_like(U)], axis=-1)
    mat_rot_limb = make_pbr_material(
        "Mat_RotLimb",
        save_and_pack_rgba("malenia_rot_limb_base", limb_rgba),
        bump_img=save_and_pack_rgba("malenia_rot_limb_bump", limb_bump_rgba),
        metallic=0.03, roughness=0.52, bump_strength=0.25
    )

    # 4. Fiery Flowing Crimson-Copper Hair (silky multi-strand organic flow!)
    nh = organic_fbm(S, S, 8, 4, 0.55, seed=31)
    strands = 0.5 + 0.5 * np.sin(U * 96.0 + nh * 4.5)
    hr = 0.72 + 0.18 * strands - 0.14 * (1.0 - V)
    hg = 0.17 + 0.10 * strands - 0.05 * (1.0 - V)
    hb = 0.09 + 0.04 * strands
    hair_rgba = np.stack([hr, hg, hb, np.ones_like(U)], axis=-1)
    hair_bump_rgba = np.stack([strands, strands, strands, np.ones_like(U)], axis=-1)
    mat_hair = make_pbr_material(
        "Mat_CrimsonHair",
        save_and_pack_rgba("malenia_hair_base", hair_rgba),
        bump_img=save_and_pack_rgba("malenia_hair_bump", hair_bump_rgba),
        metallic=0.04, roughness=0.36, bump_strength=0.18, double_sided=True
    )

    # 5. Phase 1 Scarlet Damask Cloak (smooth rich crimson cloth + embroidered gold border)
    nc = organic_fbm(S, S, 6, 5, 0.55, seed=41)
    hem_gold = np.clip((0.11 - V) * 16.0, 0.0, 1.0)
    cr = (0.44 + 0.12 * nc) * (1 - hem_gold) + 0.80 * hem_gold
    cg = (0.06 + 0.03 * nc) * (1 - hem_gold) + 0.62 * hem_gold
    cb = (0.07 + 0.02 * nc) * (1 - hem_gold) + 0.24 * hem_gold
    cape_rgba = np.stack([cr, cg, cb, np.ones_like(U)], axis=-1)
    mat_cape = make_pbr_material(
        "Mat_ScarletCape",
        save_and_pack_rgba("malenia_cape_base", cape_rgba),
        metallic=0.08, roughness=0.72, double_sided=True
    )

    # 6. Phase 1 Ivory-Cream & Gold Brocade Tunic (smooth woven linen + gold filigree trim)
    nt_n = organic_fbm(S, S, 8, 4, 0.5, seed=51)
    gold_trim = np.clip((0.08 - V) * 18.0 + (V - 0.92) * 18.0, 0.0, 1.0)
    tr = (0.76 - 0.08 * nt_n) * (1 - gold_trim) + 0.82 * gold_trim
    tg = (0.70 - 0.08 * nt_n) * (1 - gold_trim) + 0.64 * gold_trim
    tb = (0.58 - 0.07 * nt_n) * (1 - gold_trim) + 0.26 * gold_trim
    tunic_rgba = np.stack([tr, tg, tb, np.ones_like(U)], axis=-1)
    mat_tunic = make_pbr_material(
        "Mat_IvoryTunic",
        save_and_pack_rgba("malenia_tunic_base", tunic_rgba),
        metallic=0.10, roughness=0.62, double_sided=True
    )

    # 7. Hand of Malenia Blade (polished gilded pale steel)
    nb = organic_fbm(S, S, 6, 3, 0.5, seed=61)
    blade_rgba = np.stack([0.88 + 0.06 * nb, 0.82 + 0.06 * nb, 0.68 + 0.05 * nb, np.ones_like(U)], axis=-1)
    mat_blade = make_pbr_material(
        "Mat_KatanaBlade",
        save_and_pack_rgba("malenia_blade_base", blade_rgba),
        metallic=0.98, roughness=0.11
    )

    # 8. COLOSSAL ALPHA-CUTOUT BUTTERFLY-SWARM WING CANOPY (1024x1024 Ultra-Fine Painterly Mosaic!)
    # Combines organic painterly FBM foliage/rot washes + 2,600 fine pointed monarch-wing flecks!
    WS = 1024
    wu = np.linspace(0, 1, WS, dtype=np.float32)
    wv = np.linspace(0, 1, WS, dtype=np.float32)
    WU, WV = np.meshgrid(wu, wv)
    wn1 = organic_fbm(WS, WS, 6, 5, 0.56, seed=71)
    wn2 = organic_fbm(WS, WS, 16, 4, 0.55, seed=72)
    wn3 = organic_fbm(WS, WS, 48, 3, 0.55, seed=73)

    # Feathered jagged organic wing silhouette (no flat top edge!)
    top_curve = 0.82 + 0.14 * np.sin(WU * math.pi * 1.15) + 0.08 * (wn1 - 0.5)
    bot_curve = 0.08 + 0.14 * np.sin(WU * math.pi * 3.2) + 0.16 * wn1
    edge_top = 1.0 - np.clip((WV - top_curve) * 14.0, 0.0, 1.0)
    edge_bot = np.clip((WV - bot_curve) * 11.0, 0.0, 1.0)
    edge_tip = 1.0 - np.clip((WU - (0.85 + 0.13 * wn2)) * 12.0, 0.0, 1.0)
    base_alpha = edge_top * edge_bot * edge_tip
    # Open airy lacy gaps between vines & along lower trailing edge
    lace_holes = np.clip((wn2 - 0.27) * 4.2 + 0.44 * (1.0 - WU * 0.42) * WV, 0.0, 1.0)
    alpha = np.clip(base_alpha * lace_holes, 0.0, 1.0)

    # Painterly atmospheric underpainting (deep charcoal-crimson shadows + organic moss/sage + fiery scarlet veins)
    wr = 0.13 + 0.36 * wn1 * (1.0 - wn2 * 0.5) + 0.22 * wn3
    wg = 0.06 + 0.20 * wn2 * wn1 + 0.08 * wn3
    wb = 0.05 + 0.16 * wn2 * wn1
    # Pale sage-ivory rot lichen patches woven organically through mid-wing (iconic screenshot color!)
    lichen_wash = np.clip((wn1 * (1.0 - wn2) - 0.22) * 3.2, 0.0, 1.0)
    wr = wr * (1 - lichen_wash * 0.65) + 0.66 * (lichen_wash * 0.65)
    wg = wg * (1 - lichen_wash * 0.65) + 0.65 * (lichen_wash * 0.65)
    wb = wb * (1 - lichen_wash * 0.65) + 0.54 * (lichen_wash * 0.65)

    er = np.clip(wr * 0.22, 0, 1)
    eg = np.clip(wg * 0.12, 0, 1)
    eb = np.zeros((WS, WS), dtype=np.float32)

    # Stamp 2,600 ULTRA-FINE pointed butterfly-wing & petal strokes (rad 4..13px, NOT big dots!)
    rng_s = np.random.RandomState(779)
    palette = [
        ((0.76, 0.10, 0.07), (0.52, 0.05, 0.02)),  # deep scarlet
        ((0.92, 0.20, 0.10), (0.68, 0.10, 0.03)),  # fiery crimson-orange
        ((0.98, 0.66, 0.14), (1.00, 0.54, 0.09)),  # luminous monarch gold
        ((0.76, 0.74, 0.62), (0.24, 0.22, 0.16)),  # pale sage-ivory rot lichen
        ((0.46, 0.50, 0.39), (0.10, 0.10, 0.08)),  # dusty sage moss
        ((0.18, 0.05, 0.05), (0.05, 0.01, 0.01)),  # deep velvet shadow
    ]
    weights = [0.27, 0.19, 0.18, 0.16, 0.10, 0.10]
    for _ in range(2600):
        cx = int(rng_s.uniform(12, WS - 12))
        cy = int(rng_s.uniform(12, WS - 12))
        if base_alpha[cy, cx] < 0.18 and rng_s.rand() > 0.15:
            continue
        rad = int(rng_s.uniform(5, 14))
        ang = rng_s.uniform(0, math.pi)
        ca, sa = math.cos(ang), math.sin(ang)
        y0, y1 = max(0, cy - rad), min(WS, cy + rad + 1)
        x0, x1 = max(0, cx - rad), min(WS, cx + rad + 1)
        yy, xx = np.mgrid[y0:y1, x0:x1]
        dx = (xx - cx) / max(1.0, float(rad))
        dy = (yy - cy) / max(1.0, float(rad))
        rx = dx * ca - dy * sa
        ry = dx * sa + dy * ca
        # Sleek pointed V-butterfly / feather-petal silhouette
        wing_l = ((rx + 0.38) / 0.44) ** 2 + ((ry - 0.12 * abs(rx)) / 0.56) ** 2
        wing_r = ((rx - 0.38) / 0.44) ** 2 + ((ry - 0.12 * abs(rx)) / 0.56) ** 2
        mask = (wing_l < 0.85) | (wing_r < 0.85)
        pidx = rng_s.choice(len(palette), p=weights)
        col, ecol = palette[pidx]
        shade = rng_s.uniform(0.78, 1.18)
        blend = 0.82
        wr[y0:y1, x0:x1][mask] = wr[y0:y1, x0:x1][mask] * (1 - blend) + min(1.0, col[0] * shade) * blend
        wg[y0:y1, x0:x1][mask] = wg[y0:y1, x0:x1][mask] * (1 - blend) + min(1.0, col[1] * shade) * blend
        wb[y0:y1, x0:x1][mask] = wb[y0:y1, x0:x1][mask] * (1 - blend) + min(1.0, col[2] * shade) * blend
        er[y0:y1, x0:x1][mask] = np.maximum(er[y0:y1, x0:x1][mask], ecol[0])
        eg[y0:y1, x0:x1][mask] = np.maximum(eg[y0:y1, x0:x1][mask], ecol[1])
        eb[y0:y1, x0:x1][mask] = np.maximum(eb[y0:y1, x0:x1][mask], ecol[2])
        alpha[y0:y1, x0:x1][mask] = np.maximum(alpha[y0:y1, x0:x1][mask], 0.94)

    wing_rgba = np.stack([wr, wg, wb, alpha], axis=-1)
    wing_em_rgba = np.stack([er, eg, eb, np.ones_like(WU)], axis=-1)
    wing_bump = np.clip(0.30 + 0.45 * wn3 + 0.25 * wn2, 0, 1)
    wing_bump_rgba = np.stack([wing_bump, wing_bump, wing_bump, np.ones_like(WU)], axis=-1)

    mat_wing_web = make_pbr_material(
        "Mat_WingCanopy",
        save_and_pack_rgba("malenia_wing_canopy_base", wing_rgba),
        bump_img=save_and_pack_rgba("malenia_wing_canopy_bump", wing_bump_rgba),
        emissive_img=save_and_pack_rgba("malenia_wing_canopy_em", wing_em_rgba),
        metallic=0.08, roughness=0.58, bump_strength=0.42,
        emissive_strength=0.72, double_sided=True, alpha_clip=True
    )

    # 9. Wing Sinew/Vine Tendrils (deep glossy dark blood-crimson & burnt-umber organic vines!)
    nv = organic_fbm(S, S, 6, 4, 0.55, seed=81)
    vr = 0.42 + 0.26 * nv
    vg = 0.06 + 0.07 * nv
    vb = 0.04 + 0.02 * nv
    vine_rgba = np.stack([vr, vg, vb, np.ones_like(U)], axis=-1)
    vine_em = np.stack([vr * 0.65, vg * 0.25, vb * 0.05, np.ones_like(U)], axis=-1)
    mat_wing_vine = make_pbr_material(
        "Mat_WingVine",
        save_and_pack_rgba("malenia_wing_vine_base", vine_rgba),
        emissive_img=save_and_pack_rgba("malenia_wing_vine_em", vine_em),
        metallic=0.14, roughness=0.34, emissive_strength=0.42
    )

    # 10. Delicate 3D Monarch/Aeonian Butterfly Accent Materials (with painted monarch gradient!)
    def monarch_bfly_mat(mname, inner_col, outer_col, em_col, em_str=0.55):
        bs = 64
        bu = np.linspace(0, 1, bs, dtype=np.float32)
        bv = np.linspace(0, 1, bs, dtype=np.float32)
        BU, BV = np.meshgrid(bu, bv)
        dist = np.clip(np.hypot((BU - 0.5) * 2.0, (BV - 0.5) * 2.0), 0.0, 1.0)
        # Dark monarch wing rim border!
        rim = np.clip((dist - 0.78) * 5.0, 0.0, 1.0)
        r = (inner_col[0] * (1 - dist) + outer_col[0] * dist) * (1 - rim) + 0.08 * rim
        g = (inner_col[1] * (1 - dist) + outer_col[1] * dist) * (1 - rim) + 0.04 * rim
        b = (inner_col[2] * (1 - dist) + outer_col[2] * dist) * (1 - rim) + 0.04 * rim
        arr = np.stack([r, g, b, np.ones_like(BU)], axis=-1)
        em_arr = np.stack([em_col[0] * (1 - rim), em_col[1] * (1 - rim), em_col[2] * (1 - rim), np.ones_like(BU)], axis=-1)
        return make_pbr_material(
            mname,
            save_and_pack_rgba(f"{mname}_base", arr),
            emissive_img=save_and_pack_rgba(f"{mname}_em", em_arr) if em_str > 0 else None,
            metallic=0.06, roughness=0.44, emissive_strength=em_str, double_sided=True
        )

    mat_bfly_scarlet = monarch_bfly_mat("Mat_BflyScarlet", (0.90, 0.16, 0.10), (0.62, 0.09, 0.06), (0.76, 0.12, 0.05), 0.78)
    mat_bfly_gold = monarch_bfly_mat("Mat_BflyGold", (1.0, 0.76, 0.22), (0.92, 0.44, 0.10), (1.0, 0.62, 0.14), 1.25)
    mat_bfly_lichen = monarch_bfly_mat("Mat_BflyLichen", (0.80, 0.78, 0.66), (0.56, 0.54, 0.44), (0.36, 0.34, 0.24), 0.38)

    return {
        "gold": mat_gold,
        "helm_gold": mat_helm_gold,
        "skin_rot": mat_skin_rot,
        "face": mat_face,
        "rot_limb": mat_rot_limb,
        "hair": mat_hair,
        "cape": mat_cape,
        "tunic": mat_tunic,
        "blade": mat_blade,
        "wing_web": mat_wing_web,
        "wing_vine": mat_wing_vine,
        "bfly": [mat_bfly_scarlet, mat_bfly_gold, mat_bfly_lichen]
    }


# ---------------------------------------------------------------------------
# Geometry Helpers
# ---------------------------------------------------------------------------
def make_empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(o)
    o.location = loc
    if parent:
        o.parent = parent
    return o


def finalize_mesh(name, bm, mat, parent=None, loc=(0, 0, 0), smooth=True,
                  uv_project="CYLINDER", subsurf_levels=0, mirror_u=False):
    mesh = bpy.data.meshes.new(name)
    uv_layer = bm.loops.layers.uv.verify()
    verts = list(bm.verts)
    if verts:
        zs = [v.co.z for v in verts]
        zmin, zmax = min(zs), max(zs)
        zspan = max(1e-4, zmax - zmin)
        xs = [v.co.x for v in verts]
        xmin, xmax = min(xs), max(xs)
        xspan = max(1e-4, xmax - xmin)
        for f in bm.faces:
            for loop in f.loops:
                co = loop.vert.co
                if uv_project == "PLANAR_XZ":
                    u = (co.x - xmin) / xspan
                    if mirror_u:
                        u = 1.0 - u
                    v = (co.z - zmin) / zspan
                else:
                    ang = math.atan2(co.y, co.x)
                    u = (ang + math.pi) / (2.0 * math.pi)
                    v = (co.z - zmin) / zspan
                loop[uv_layer].uv = (u, v)

    bm.to_mesh(mesh)
    bm.free()
    if smooth:
        for poly in mesh.polygons:
            poly.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    if mat:
        obj.data.materials.append(mat)
    if parent:
        obj.parent = parent

    if subsurf_levels > 0:
        mod = obj.modifiers.new("Subsurf", "SUBSURF")
        mod.levels = subsurf_levels
        mod.render_levels = subsurf_levels
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        bpy.ops.object.modifier_apply(modifier="Subsurf")
        obj.select_set(False)
        for poly in obj.data.polygons:
            poly.use_smooth = True

    return obj


def build_loft(rings, segs=22, cap_bottom=True, cap_top=True):
    bm = bmesh.new()
    ring_verts = []
    for item in rings:
        z, rx, ry, ox, oy = item[:5]
        fn = item[5] if len(item) > 5 else None
        rv = []
        for i in range(segs):
            th = (i / segs) * 2.0 * math.pi
            cx = math.cos(th)
            sy = math.sin(th)
            mx, my = fn(th) if fn else (1.0, 1.0)
            rv.append(bm.verts.new((ox + cx * rx * mx, oy + sy * ry * my, z)))
        ring_verts.append(rv)

    for r in range(len(ring_verts) - 1):
        a = ring_verts[r]
        b = ring_verts[r + 1]
        for i in range(segs):
            ni = (i + 1) % segs
            bm.faces.new((a[i], a[ni], b[ni], b[i]))

    if cap_bottom and ring_verts:
        bm.faces.new(list(reversed(ring_verts[0])))
    if cap_top and ring_verts:
        bm.faces.new(ring_verts[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def build_tube(bm, points, radii, segs=7):
    rings = []
    n = len(points)
    prev_up = Vector((0, 0, 1))
    for idx, pt in enumerate(points):
        p = Vector(pt)
        if idx == 0:
            tangent = (Vector(points[1]) - p).normalized()
        elif idx == n - 1:
            tangent = (p - Vector(points[idx - 1])).normalized()
        else:
            tangent = (Vector(points[idx + 1]) - Vector(points[idx - 1])).normalized()
        if tangent.length < 1e-5:
            tangent = Vector((1, 0, 0))
        if abs(tangent.dot(prev_up)) > 0.94:
            prev_up = Vector((0, 1, 0))
        side = tangent.cross(prev_up).normalized()
        up = side.cross(tangent).normalized()
        prev_up = up
        rad = radii[idx]
        rv = []
        for s in range(segs):
            ang = (s / segs) * 2.0 * math.pi
            off = side * (math.cos(ang) * rad) + up * (math.sin(ang) * rad)
            rv.append(bm.verts.new(p + off))
        rings.append(rv)

    for r in range(len(rings) - 1):
        a, b = rings[r], rings[r + 1]
        for s in range(segs):
            ns = (s + 1) % segs
            bm.faces.new((a[s], a[ns], b[ns], b[s]))
    tip = bm.verts.new(Vector(points[-1]))
    for s in range(segs):
        ns = (s + 1) % segs
        bm.faces.new((rings[-1][s], rings[-1][ns], tip))


def build_ribbon_strand(bm, points, widths, twist=0.0):
    rows = []
    n = len(points)
    for idx, pt in enumerate(points):
        p = Vector(pt)
        if idx == 0:
            tan = (Vector(points[1]) - p).normalized()
        elif idx == n - 1:
            tan = (p - Vector(points[idx - 1])).normalized()
        else:
            tan = (Vector(points[idx + 1]) - Vector(points[idx - 1])).normalized()
        ref = Vector((0, 1, 0)) if abs(tan.y) < 0.85 else Vector((1, 0, 0))
        side = tan.cross(ref).normalized()
        up = side.cross(tan).normalized()
        ang = twist * (idx / max(1, n - 1))
        wdir = side * math.cos(ang) + up * math.sin(ang)
        hw = widths[idx] * 0.5
        v0 = bm.verts.new(p - wdir * hw)
        v1 = bm.verts.new(p + up * (hw * 0.22))
        v2 = bm.verts.new(p + wdir * hw)
        rows.append((v0, v1, v2))

    for i in range(len(rows) - 1):
        a, b = rows[i], rows[i + 1]
        bm.faces.new((a[0], a[1], b[1], b[0]))
        bm.faces.new((a[1], a[2], b[2], b[1]))


def add_butterfly_3d(bm, center, size, yaw, pitch, roll, fold_angle=0.48):
    """Adds a sleek delicate 3D folded Monarch butterfly."""
    rot = Euler((pitch, roll, yaw), "XYZ").to_matrix()
    c = Vector(center)
    s = size
    cf, sf = math.cos(fold_angle), math.sin(fold_angle)
    for side in (-1.0, 1.0):
        pts = [
            Vector((0.0, -0.22 * s, 0.0)),
            Vector((0.0,  0.28 * s, 0.0)),
            Vector((side * 0.92 * s,  0.58 * s, 0.0)),
            Vector((side * 1.00 * s,  0.04 * s, 0.0)),
            Vector((side * 0.62 * s, -0.54 * s, 0.0)),
        ]
        wverts = []
        for p in pts:
            wp = c + rot @ Vector((p.x * cf, p.y, abs(p.x) * sf))
            wverts.append(bm.verts.new(wp))
        if side > 0:
            bm.faces.new((wverts[0], wverts[1], wverts[2], wverts[3]))
            bm.faces.new((wverts[0], wverts[3], wverts[4]))
        else:
            bm.faces.new((wverts[1], wverts[0], wverts[3], wverts[2]))
            bm.faces.new((wverts[3], wverts[0], wverts[4]))


# ---------------------------------------------------------------------------
# Sculpted Goddess of Rot + Phase 1 Valkyrie Builder (v3 AAA)
# ---------------------------------------------------------------------------
def build_malenia():
    clear_scene()
    mats = generate_textures_and_materials()

    # Exact rig hierarchy compatible with boss/src/animator.js & models.test.mjs!
    root = make_empty("Root", (0, 0, 0))
    pelvis = make_empty("Pelvis", (0, 0, 1.32), root)
    torso = make_empty("Torso", (0, 0, 0.08), pelvis)
    head = make_empty("Head", (0, 0, 0.66), torso)
    cape = make_empty("Cape", (0, 0.125, 0.56), torso)

    # Tighter anatomical shoulder pivot X (±0.215) so arms nestle seamlessly into deltoids!
    arm_l = make_empty("ArmL", (0.215, 0.0, 0.52), torso)
    forearm_l = make_empty("ForearmL", (0.045, 0.0, -0.40), arm_l)

    arm_r = make_empty("ArmR", (-0.215, 0.0, 0.52), torso)
    forearm_r = make_empty("ForearmR", (-0.050, -0.005, -0.41), arm_r)
    katana = make_empty("Katana", (-0.028, -0.055, -0.39), forearm_r)

    wings_group = make_empty("WingsGroup", (0, 0.135, 0.46), torso)
    wing_l = make_empty("WingL", (0.055, 0.0, 0.0), wings_group)
    wing_r = make_empty("WingR", (-0.055, 0.0, 0.0), wings_group)

    leg_l = make_empty("LegL", (0.115, 0.0, -0.02), pelvis)
    shin_l = make_empty("ShinL", (0.010, -0.008, -0.58), leg_l)

    leg_r = make_empty("LegR", (-0.115, 0.0, -0.02), pelvis)
    shin_r = make_empty("ShinR", (-0.010, -0.008, -0.58), leg_r)

    # ------------------------------------------------------------------
    # 1. SEAMLESS ANATOMICAL PELVIS + TORSO (Subsurf=1 for silk contours!)
    # ------------------------------------------------------------------
    def pelvis_sculpt(th):
        front = max(0.0, -math.sin(th))
        back = max(0.0, math.sin(th))
        return (1.0, 1.0 + 0.14 * back - 0.04 * front)

    bm_pelvis = build_loft([
        (-0.15, 0.115, 0.082, 0, 0.006, pelvis_sculpt),
        (-0.07, 0.175, 0.114, 0, 0.008, pelvis_sculpt),
        ( 0.00, 0.188, 0.120, 0, 0.006, pelvis_sculpt),
        ( 0.06, 0.164, 0.108, 0, 0.002, pelvis_sculpt),
        ( 0.13, 0.130, 0.092, 0, 0.000),  # tucks smoothly inside Torso waist!
    ], segs=24)
    finalize_mesh("Pelvis_Body", bm_pelvis, mats["skin_rot"], pelvis, subsurf_levels=1)

    def bust_sculpt(th):
        front = max(0.0, -math.sin(th))
        chest_lobes = math.exp(-((abs(math.cos(th)) - 0.45) / 0.34) ** 2) * (front ** 1.45)
        return (1.0 + 0.03 * chest_lobes, 1.0 + 0.25 * chest_lobes)

    bm_torso = build_loft([
        (-0.04, 0.174, 0.112, 0,  0.004),  # overlaps Pelvis seamlessly with zero seam!
        ( 0.06, 0.136, 0.096, 0,  0.000),
        ( 0.14, 0.120, 0.090, 0, -0.002),  # graceful narrow waist
        ( 0.24, 0.145, 0.104, 0, -0.005),  # ribcage
        ( 0.35, 0.166, 0.114, 0, -0.007, bust_sculpt),
        ( 0.44, 0.184, 0.110, 0, -0.004, bust_sculpt),
        ( 0.53, 0.205, 0.098, 0,  0.002),  # regal Valkyrie shoulders
        ( 0.58, 0.118, 0.078, 0,  0.004),  # trapezius
        ( 0.64, 0.056, 0.058, 0,  0.002),  # slender neck
        ( 0.72, 0.050, 0.052, 0,  0.000),
    ], segs=26)
    finalize_mesh("Torso_Body", bm_torso, mats["skin_rot"], torso, subsurf_levels=1)

    # ------------------------------------------------------------------
    # 2. SCULPTED HEAD + WILD FLOWING CRIMSON GODDESS HAIR
    # ------------------------------------------------------------------
    def face_sculpt(th):
        front = max(0.0, -math.sin(th))
        cheek = math.exp(-((abs(math.cos(th)) - 0.62) / 0.28) ** 2) * front
        nose = math.exp(-(math.cos(th) / 0.18) ** 2) * (front ** 2.2)
        return (1.0 + 0.04 * cheek, 1.0 + 0.14 * nose + 0.04 * cheek)

    bm_head = build_loft([
        (-0.02, 0.046, 0.048, 0,  0.000),
        ( 0.04, 0.062, 0.076, 0, -0.012),  # delicate chin
        ( 0.10, 0.084, 0.098, 0, -0.006, face_sculpt),
        ( 0.16, 0.090, 0.104, 0,  0.000, face_sculpt),
        ( 0.23, 0.088, 0.102, 0,  0.006),
        ( 0.28, 0.068, 0.082, 0,  0.010),
        ( 0.31, 0.028, 0.036, 0,  0.010),
    ], segs=24)
    finalize_mesh("Head_Face", bm_head, mats["face"], head, subsurf_levels=1)

    # Sculpted flowing fiery red hair: full soft volume cap + 30 fine windswept locks
    # (kept cleanly behind brow so Phase 1 helm fits cleanly over it!)
    bm_hair = bmesh.new()
    rng_h = random.Random(202)
    bm_crown = build_loft([
        (0.16, 0.093, 0.107, 0, 0.010),
        (0.24, 0.097, 0.111, 0, 0.012),
        (0.29, 0.078, 0.092, 0, 0.013),
        (0.32, 0.036, 0.044, 0, 0.012),
    ], segs=20, cap_bottom=False, cap_top=True)
    vmap = {v.index: bm_hair.verts.new(v.co) for v in bm_crown.verts}
    for f in bm_crown.faces:
        bm_hair.faces.new([vmap[v.index] for v in f.verts])
    bm_crown.free()

    for i in range(30):
        # Sweeps from temples around the back (leaving front face clearly visible!)
        ang = -math.pi * 0.14 + (i / 29.0) * (math.pi * 1.28)
        cx, sy = math.cos(ang), math.sin(ang)
        is_side = (i < 5 or i > 24)
        length = rng_h.uniform(0.42, 0.62) if is_side else rng_h.uniform(0.62, 1.05)
        pts = []
        widths = []
        for s in range(9):
            t = s / 8.0
            wave = math.sin(t * 5.2 + i * 0.85) * (0.042 * t)
            # Sweeps outward into the wind/wings!
            flare = 1.0 + t * (1.85 if not is_side else 1.25)
            rx = (0.094 * flare + wave) * cx
            ry = (0.104 * flare + 0.05 * t) * sy + (0.09 * t if not is_side else 0.02 * t)
            rz = 0.27 - t * length + math.sin(t * math.pi) * 0.025
            pts.append((rx, ry, rz))
            widths.append((0.046 if is_side else 0.054) * (1.0 - 0.72 * t) + 0.008)
        build_ribbon_strand(bm_hair, pts, widths, twist=rng_h.uniform(-0.4, 0.4))
    bmesh.ops.recalc_face_normals(bm_hair, faces=bm_hair.faces)
    finalize_mesh("Head_Hair", bm_hair, mats["hair"], head)

    # ------------------------------------------------------------------
    # 3. RIGHT ARM — GLEAMING UNALLOYED GOLD PROSTHETIC + HAND OF MALENIA
    # ------------------------------------------------------------------
    bm_arm_r = build_loft([
        (-0.41, 0.044, 0.046, -0.048, -0.004),
        (-0.28, 0.052, 0.054, -0.034, -0.002),
        (-0.14, 0.060, 0.064, -0.018,  0.000),
        (-0.02, 0.072, 0.076, -0.005,  0.002),
        ( 0.04, 0.078, 0.080,  0.008,  0.002),  # sculpted rounded golden shoulder pauldron
        ( 0.09, 0.046, 0.048,  0.028,  0.002),  # nests seamlessly into shoulder!
    ], segs=22)
    bmesh.ops.create_icosphere(bm_arm_r, subdivisions=2, radius=0.046,
                               matrix=Matrix.Translation((-0.050, -0.005, -0.41)))
    finalize_mesh("ArmR_ProstheticUpper", bm_arm_r, mats["gold"], arm_r, subsurf_levels=1)

    bm_fore_r = build_loft([
        (-0.40, 0.030, 0.038, -0.028, -0.050),  # golden prosthetic hand
        (-0.32, 0.035, 0.037, -0.022, -0.036),  # wrist cuff
        (-0.22, 0.048, 0.050, -0.015, -0.022),  # engraved golden vambrace
        (-0.10, 0.052, 0.054, -0.008, -0.008),
        ( 0.02, 0.046, 0.048,  0.000,  0.000),
    ], segs=22)
    finalize_mesh("ForearmR_ProstheticGauntlet", bm_fore_r, mats["gold"], forearm_r, subsurf_levels=1)

    # Hand of Malenia (2.15m razor-slim gilded katana sweeping gracefully DOWNWARD & FORWARD!)
    # Rotating (0, -1, 0) by +kat_pitch around X tilts blade downward (-Z) and forward (-Y)!
    kat_pitch = math.radians(38)
    kat_yaw = math.radians(-10)  # subtle outward Valkyrie poise angle
    kat_mat = Matrix.Rotation(kat_yaw, 3, "Z") @ Matrix.Rotation(kat_pitch, 3, "X")
    bm_hilt = build_loft([
        ( 0.24, 0.016, 0.020, 0, 0.0),
        ( 0.00, 0.017, 0.022, 0, 0.0),
        (-0.04, 0.045, 0.052, 0, 0.0),  # oval gilded tsuba
        (-0.06, 0.045, 0.052, 0, 0.0),
        (-0.10, 0.018, 0.022, 0, 0.0),
    ], segs=16)
    bmesh.ops.rotate(bm_hilt, cent=(0, 0, 0), matrix=kat_mat @ Matrix.Rotation(math.radians(90), 3, "X"), verts=bm_hilt.verts)
    finalize_mesh("Katana_Hilt", bm_hilt, mats["gold"], katana)

    bm_blade = bmesh.new()
    b_segs = 18
    blade_len = 2.15
    b_rings = []
    for i in range(b_segs + 1):
        t = i / b_segs
        y = -0.10 - t * blade_len
        curve_z = (t ** 2) * 0.13
        width = 0.022 * (1.0 - 0.58 * (t ** 1.6))
        thick = 0.006 * (1.0 - 0.65 * t)
        if i == b_segs:
            width = 0.001
            thick = 0.001
        v0 = bm_blade.verts.new((-thick, y, curve_z))
        v1 = bm_blade.verts.new((0.0, y, curve_z + width))
        v2 = bm_blade.verts.new((thick, y, curve_z))
        v3 = bm_blade.verts.new((0.0, y, curve_z - width * 0.65))
        b_rings.append((v0, v1, v2, v3))
    for i in range(b_segs):
        a, b = b_rings[i], b_rings[i + 1]
        for k in range(4):
            nk = (k + 1) % 4
            bm_blade.faces.new((a[k], a[nk], b[nk], b[k]))
    bmesh.ops.rotate(bm_blade, cent=(0, 0, 0), matrix=kat_mat, verts=bm_blade.verts)
    bmesh.ops.recalc_face_normals(bm_blade, faces=bm_blade.faces)
    finalize_mesh("Katana_Blade", bm_blade, mats["blade"], katana, smooth=False)

    # ------------------------------------------------------------------
    # 4. LEFT ARM — SLENDER PALE FLESH + DARK ROT FOREARM (rounded deltoid!)
    # ------------------------------------------------------------------
    bm_arm_l = build_loft([
        (-0.40, 0.036, 0.038,  0.044, 0.000),
        (-0.26, 0.043, 0.045,  0.030, 0.000),
        (-0.12, 0.050, 0.053,  0.015, 0.000),
        ( 0.00, 0.060, 0.062, -0.002, 0.000),  # rounded deltoid cap
        ( 0.06, 0.044, 0.046, -0.022, 0.000),  # tucks cleanly into torso shoulder
    ], segs=20)
    bmesh.ops.create_icosphere(bm_arm_l, subdivisions=2, radius=0.039,
                               matrix=Matrix.Translation((0.045, 0.0, -0.40)))
    finalize_mesh("ArmL_FleshUpper", bm_arm_l, mats["skin_rot"], arm_l, subsurf_levels=1)

    bm_fore_l = build_loft([
        (-0.41, 0.020, 0.032, 0.026, -0.028),  # graceful slender hand
        (-0.33, 0.025, 0.027, 0.018, -0.018),
        (-0.20, 0.036, 0.038, 0.010, -0.008),
        (-0.08, 0.041, 0.043, 0.004, -0.002),
        ( 0.02, 0.039, 0.041, 0.000,  0.000),
    ], segs=20)
    finalize_mesh("ForearmL_RotHand", bm_fore_l, mats["rot_limb"], forearm_l, subsurf_levels=1)

    # ------------------------------------------------------------------
    # 5. LEFT LEG — FULL UNALLOYED GOLD PROSTHETIC (WITH ORNATE KNEE GUARD!)
    # ------------------------------------------------------------------
    def kneecap_sculpt(th):
        front = max(0.0, -math.sin(th))
        return (1.0 + 0.10 * front, 1.0 + 0.28 * (front ** 2))

    bm_leg_l = build_loft([
        (-0.60, 0.062, 0.070,  0.010, -0.008, kneecap_sculpt),
        (-0.52, 0.068, 0.076,  0.008, -0.006, kneecap_sculpt),  # embossed golden knee shield
        (-0.38, 0.080, 0.084,  0.006,  0.000),
        (-0.20, 0.095, 0.100,  0.002,  0.002),
        (-0.04, 0.104, 0.108, -0.002,  0.004),
        ( 0.04, 0.086, 0.090, -0.012,  0.004),  # tucks smoothly inside pelvis!
    ], segs=22)
    bmesh.ops.create_icosphere(bm_leg_l, subdivisions=2, radius=0.064,
                               matrix=Matrix.Translation((0.010, -0.012, -0.58)))
    finalize_mesh("LegL_GoldProstheticThigh", bm_leg_l, mats["gold"], leg_l, subsurf_levels=1)

    bm_shin_l = build_loft([
        (-0.72, 0.042, 0.092, 0.000, -0.044),  # sculpted golden foot
        (-0.66, 0.040, 0.056, 0.000, -0.016),  # ankle cuff
        (-0.52, 0.045, 0.048, 0.000,  0.000),
        (-0.32, 0.062, 0.068, 0.000,  0.008),  # sculpted golden calf
        (-0.12, 0.060, 0.066, 0.000,  0.002),
        ( 0.04, 0.062, 0.068, 0.000, -0.004, kneecap_sculpt),
    ], segs=22)
    finalize_mesh("ShinL_GoldProstheticGreave", bm_shin_l, mats["gold"], shin_l, subsurf_levels=1)

    # ------------------------------------------------------------------
    # 6. RIGHT LEG — PALE FLESH THIGH + DARK ROT KNEE -> GOLD LOWER SHIN
    # ------------------------------------------------------------------
    bm_leg_r = build_loft([
        (-0.60, 0.060, 0.066, -0.010, -0.008),
        (-0.48, 0.068, 0.074, -0.008, -0.004),
        (-0.32, 0.084, 0.090, -0.004,  0.000),
        (-0.14, 0.096, 0.102,  0.000,  0.003),
        ( 0.04, 0.086, 0.090,  0.012,  0.004),
    ], segs=22)
    bmesh.ops.create_icosphere(bm_leg_r, subdivisions=2, radius=0.060,
                               matrix=Matrix.Translation((-0.010, -0.010, -0.58)))
    finalize_mesh("LegR_RotFleshThigh", bm_leg_r, mats["rot_limb"], leg_r, subsurf_levels=1)

    bm_shin_r = build_loft([
        (-0.72, 0.042, 0.092, 0.000, -0.044),
        (-0.66, 0.040, 0.056, 0.000, -0.016),
        (-0.52, 0.045, 0.048, 0.000,  0.000),
        (-0.32, 0.062, 0.068, 0.000,  0.008),
        (-0.12, 0.060, 0.065, 0.000,  0.002),
        ( 0.02, 0.059, 0.064, 0.000, -0.002),
    ], segs=22)
    finalize_mesh("ShinR_GoldProstheticGreave", bm_shin_r, mats["gold"], shin_r, subsurf_levels=1)

    # ------------------------------------------------------------------
    # 7. PHASE 1 ARMOR LAYER (P1_ prefix — generous clearance, zero poke-through!)
    # ------------------------------------------------------------------
    # 7a. Iconic Winged Valkyrie Helm
    bm_helm = build_loft([
        (0.07, 0.106, 0.122, 0, -0.012),
        (0.15, 0.116, 0.132, 0,  0.002),
        (0.24, 0.118, 0.134, 0,  0.010),
        (0.32, 0.096, 0.112, 0,  0.014),
        (0.37, 0.044, 0.054, 0,  0.015),
    ], segs=24, cap_bottom=False, cap_top=True)
    for side in (-1.0, 1.0):
        for fi in range(3):
            pts, ws = [], []
            span = 0.44 - fi * 0.06
            elev = 0.34 - fi * 0.09
            for s in range(7):
                t = s / 6.0
                pts.append((side * (0.11 + t * span), 0.015 + t * (0.18 + fi * 0.04), 0.19 - fi * 0.03 + (t ** 1.25) * elev))
                ws.append(0.076 * (1.0 - 0.55 * t))
            build_ribbon_strand(bm_helm, pts, ws, twist=side * 0.32)
    bmesh.ops.recalc_face_normals(bm_helm, faces=bm_helm.faces)
    finalize_mesh("P1_ValkyrieHelm", bm_helm, mats["helm_gold"], head)

    # 7b. Phase 1 Ivory-Gold Battle Tunic (+3.5cm clearance over bust/shoulders!)
    bm_tunic = build_loft([
        (-0.04, 0.205, 0.148, 0,  0.002),
        ( 0.12, 0.162, 0.126, 0, -0.002),
        ( 0.28, 0.202, 0.156, 0, -0.010),
        ( 0.44, 0.228, 0.164, 0, -0.010),
        ( 0.55, 0.236, 0.130, 0,  0.002),
        ( 0.62, 0.105, 0.095, 0,  0.002),
    ], segs=26, cap_bottom=False, cap_top=False)
    finalize_mesh("P1_BattleTunic", bm_tunic, mats["tunic"], torso, subsurf_levels=1)

    # 7c. Phase 1 Ornate Gold Waist Belt + Neck Collar Gorget (bold clear silhouette over tunic!)
    bm_belt = build_loft([
        (0.04, 0.212, 0.158, 0, -0.002),
        (0.11, 0.194, 0.148, 0, -0.002),
        (0.17, 0.204, 0.154, 0, -0.002),
    ], segs=26, cap_bottom=False, cap_top=False)
    finalize_mesh("P1_GoldBelt", bm_belt, mats["helm_gold"], torso)

    bm_gorget = build_loft([
        (0.49, 0.238, 0.148, 0, -0.002),
        (0.55, 0.216, 0.132, 0,  0.000),
        (0.61, 0.118, 0.104, 0,  0.002),
    ], segs=24, cap_bottom=False, cap_top=False)
    finalize_mesh("P1_GoldCollar", bm_gorget, mats["helm_gold"], torso)

    # 7d. Phase 1 Ivory Left Sleeve (tapers smoothly into shoulder cap!)
    bm_slv_u = build_loft([
        (-0.41, 0.052, 0.054,  0.044, 0.000),
        (-0.20, 0.060, 0.062,  0.022, 0.000),
        ( 0.00, 0.072, 0.074, -0.004, 0.000),
        ( 0.07, 0.044, 0.048, -0.026, 0.000),
    ], segs=18, cap_bottom=False, cap_top=True)
    finalize_mesh("P1_LeftSleeveUpper", bm_slv_u, mats["tunic"], arm_l, subsurf_levels=1)

    bm_slv_f = build_loft([
        (-0.33, 0.042, 0.044, 0.020, -0.018),
        (-0.14, 0.052, 0.054, 0.008, -0.006),
        ( 0.02, 0.054, 0.056, 0.000,  0.000),
    ], segs=18, cap_bottom=False, cap_top=False)
    finalize_mesh("P1_LeftSleeveForearm", bm_slv_f, mats["tunic"], forearm_l)

    # 7e. Phase 1 Flowing Battle Skirt (generous clearance over both thighs!)
    def skirt_pleat(th):
        return (1.0 + 0.05 * math.sin(th * 8.0), 1.0 + 0.05 * math.sin(th * 8.0))

    bm_skirt = build_loft([
        (-0.90, 0.42, 0.31, 0, 0.025, skirt_pleat),
        (-0.56, 0.36, 0.26, 0, 0.018, skirt_pleat),
        (-0.26, 0.29, 0.20, 0, 0.010),
        ( 0.02, 0.23, 0.16, 0, 0.004),
        ( 0.10, 0.19, 0.14, 0, 0.002),
    ], segs=28, cap_bottom=False, cap_top=False)
    finalize_mesh("P1_BattleSkirt", bm_skirt, mats["tunic"], pelvis, subsurf_levels=1)

    # 7f. Phase 1 Scarlet Damask Cloak (child of Cape empty — shed in Phase 2!)
    bm_cape = bmesh.new()
    rows_c, cols_c = 12, 14
    grid = []
    for r in range(rows_c):
        tr = r / (rows_c - 1)
        row_v = []
        half_w = 0.26 + tr * 0.40
        z = 0.02 - tr * 1.56
        y = 0.03 + tr * 0.28 + math.sin(tr * math.pi) * 0.06
        for c in range(cols_c):
            tc = (c / (cols_c - 1)) * 2.0 - 1.0
            fold = math.sin(tc * math.pi * 3.0) * (0.048 * tr)
            curve_y = (1.0 - tc * tc) * 0.06 + fold
            row_v.append(bm_cape.verts.new((tc * half_w, y + curve_y, z)))
        grid.append(row_v)
    for r in range(rows_c - 1):
        for c in range(cols_c - 1):
            bm_cape.faces.new((grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]))
    bmesh.ops.recalc_face_normals(bm_cape, faces=bm_cape.faces)
    finalize_mesh("P1_ScarletCapeMesh", bm_cape, mats["cape"], cape, uv_project="PLANAR_XZ")

    # ------------------------------------------------------------------
    # 8. PHASE 2 COLOSSAL GODDESS OF ROT WINGS (ALPHA-CUTOUT BUTTERFLY CANOPY!)
    # ------------------------------------------------------------------
    def build_goddess_wing(parent_empty, side, seed_offset):
        suffix = "L" if side > 0 else "R"
        rng = random.Random(900 + seed_offset)

        def upper_arch(u):
            x = side * (0.06 + u * 2.72)
            # Sweeps out wide, dips slightly mid-inner, arches majestically up toward outer tip!
            z = 0.04 + math.sin(u * math.pi * 0.72) * 0.70 + (u ** 2.2) * 0.62 - (max(0, u - 0.86) ** 2) * 1.9
            y = 0.06 + (u ** 1.35) * 0.56 + math.sin(u * math.pi) * 0.14
            return Vector((x, y, z))

        def lower_edge(u):
            x = side * (0.05 + u * 2.55)
            scallop = math.sin(u * math.pi * 3.4) * 0.22 + math.sin(u * math.pi * 7.5) * 0.07
            z = -0.24 - math.sin(u * math.pi * 0.80) * 0.78 + (u ** 1.55) * 0.90 + scallop
            y = 0.10 + (u ** 1.25) * 0.60 + math.cos(u * math.pi * 2.0) * 0.07
            return Vector((x, y, z))

        # LAYER A: Feathered Alpha-Cutout Painterly Butterfly Canopy (ZERO hard triangle edges!)
        bm_web = bmesh.new()
        u_steps, v_steps = 22, 8
        wgrid = []
        for iu in range(u_steps + 1):
            u = iu / u_steps
            top_p = upper_arch(u)
            bot_p = lower_edge(u)
            col_v = []
            for iv in range(v_steps + 1):
                v = iv / v_steps
                p = bot_p.lerp(top_p, v)
                camber = math.sin(v * math.pi) * (0.14 * math.sin(u * math.pi))
                ripple = math.sin(u * 13.0 + v * 5.0) * 0.04
                p.y -= camber + ripple
                col_v.append(bm_web.verts.new(p))
            wgrid.append(col_v)
        for iu in range(u_steps):
            for iv in range(v_steps):
                a0, a1 = wgrid[iu][iv], wgrid[iu][iv + 1]
                b0, b1 = wgrid[iu + 1][iv], wgrid[iu + 1][iv + 1]
                if side > 0:
                    bm_web.faces.new((a0, b0, b1, a1))
                else:
                    bm_web.faces.new((a0, a1, b1, b0))
        bmesh.ops.recalc_face_normals(bm_web, faces=bm_web.faces)
        finalize_mesh(
            f"Wing{suffix}_Canopy", bm_web, mats["wing_web"], parent_empty,
            uv_project="PLANAR_XZ", mirror_u=(side < 0)
        )

        # LAYER B: Sleek Twisting Dark-Crimson Organic Vine/Sinew Branches (9 sinuous tendrils)
        bm_vines = bmesh.new()
        vine_specs = [
            (0.92, 0.96, 1.00, 0.09, 2.2, 0.048),  # primary arch vine
            (0.82, 0.85, 0.96, 0.13, 3.0, 0.036),  # upper sinuous tendril
            (0.70, 0.58, 0.88, 0.15, 3.5, 0.032),  # mid-upper swirl
            (0.56, 0.40, 0.82, 0.17, 3.9, 0.028),  # center sweeping branch
            (0.42, 0.18, 0.72, 0.14, 3.2, 0.026),  # lower-mid arch
            (0.28, 0.06, 0.60, 0.13, 2.8, 0.024),  # inner trailing root
            (0.64, 0.22, 0.90, 0.18, 4.2, 0.022),  # crossing organic spiral
            (0.86, 0.52, 0.98, 0.11, 3.4, 0.022),  # wingtip fork
            (0.48, 0.72, 0.76, 0.14, 3.6, 0.020),  # upward curl tendril
        ]
        for vi, (vs, ve, umax, samp, sfreq, brad) in enumerate(vine_specs):
            pts, rads = [], []
            for k in range(16):
                t = k / 15.0
                u = t * umax
                v = vs * (1 - t) + ve * t + math.sin(t * math.pi * sfreq + vi) * (samp * math.sin(t * math.pi))
                v = max(0.02, min(1.02, v))
                p = lower_edge(u).lerp(upper_arch(u), v)
                p.y += math.cos(t * math.pi * 2.5 + vi) * 0.055 - 0.025
                pts.append(p)
                rads.append(brad * (1.0 - 0.82 * (t ** 1.15)) + 0.004)
            build_tube(bm_vines, pts, rads, segs=6)
        bmesh.ops.recalc_face_normals(bm_vines, faces=bm_vines.faces)
        finalize_mesh(f"Wing{suffix}_CrimsonVines", bm_vines, mats["wing_vine"], parent_empty)

        # LAYER C: 140 Delicate 3D Monarch/Aeonian Butterflies (sleek smaller proportions!)
        bm_bflys = [bmesh.new() for _ in range(3)]  # scarlet, molten-gold, pale-lichen
        bfly_weights = [0.42, 0.34, 0.24]
        for bi in range(140):
            u = rng.random() ** 0.82
            if bi < 45:
                v = rng.choice([rng.uniform(0.02, 0.24), rng.uniform(0.78, 1.04)])
                u = min(1.03, u + 0.10)
            else:
                v = rng.uniform(0.08, 0.96)
            u_c = min(1.0, max(0.04, u))
            base_p = lower_edge(u_c).lerp(upper_arch(u_c), max(0.0, min(1.0, v)))
            extra_x = side * max(0.0, u - 1.0) * 1.1
            pos = Vector((
                base_p.x + extra_x + rng.uniform(-0.06, 0.06),
                base_p.y + rng.uniform(-0.10, 0.08),
                base_p.z + rng.uniform(-0.06, 0.06)
            ))
            # Sleek, delicate realistic butterfly scale (0.045..0.095 instead of chunky slabs!)
            size = rng.uniform(0.048, 0.096)
            yaw = rng.uniform(-math.pi, math.pi)
            pitch = rng.uniform(-0.8, 0.8) + math.pi * 0.5
            roll = rng.uniform(-0.7, 0.7)
            fold = rng.uniform(0.28, 0.75)
            rpick = rng.random()
            bucket = 0 if rpick < bfly_weights[0] else (1 if rpick < bfly_weights[0] + bfly_weights[1] else 2)
            add_butterfly_3d(bm_bflys[bucket], pos, size, yaw, pitch, roll, fold)

        b_names = ["Scarlet", "Gold", "Lichen"]
        for idx_b, bbm in enumerate(bm_bflys):
            bmesh.ops.recalc_face_normals(bbm, faces=bbm.faces)
            finalize_mesh(f"Wing{suffix}_Bfly_{b_names[idx_b]}", bbm, mats["bfly"][idx_b], parent_empty, smooth=False)

    build_goddess_wing(wing_l, +1.0, seed_offset=1)
    build_goddess_wing(wing_r, -1.0, seed_offset=2)

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    total_verts = sum(len(o.data.vertices) for o in bpy.data.objects if o.type == "MESH")
    total_polys = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH")
    return {
        "blend": BLEND_PATH,
        "objects": len(bpy.data.objects),
        "verts": total_verts,
        "polys": total_polys
    }


if __name__ == "__main__":
    print(build_malenia())
