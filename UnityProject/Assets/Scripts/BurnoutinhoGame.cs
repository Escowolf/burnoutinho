using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

public sealed class BurnoutinhoGame : MonoBehaviour
{
    public Texture2D grassSheet;
    public Texture2D plantSheet;
    private readonly Color ink = new Color32(35, 39, 57, 255);
    private readonly Color grass = new Color32(43, 72, 63, 255);
    private readonly Color sand = new Color32(162, 145, 111, 255);
    private readonly Color gold = new Color32(255, 201, 75, 255);
    private readonly Color coral = new Color32(255, 91, 55, 255);
    private Transform player;
    private Transform face;
    private Transform bag;
    private Text prompt;
    private Text stats;
    private Text notice;
    private Button actionButton;
    private Vector2 position = new Vector2(-4.5f, -1.5f);
    private Vector2 moveInput;
    private string nearby = "";
    private int life = 100;
    private int stress = 18;
    private int insights;
    private int focus = 2;
    private int runPuzzles;
    private float runTime;
    private bool running;
    private bool facingRight = true;

    private void Start()
    {
        Application.targetFrameRate = 60;
        BuildCamera();
        BuildWorld();
        BuildHud();
        RefreshHud();
    }

    private void Update()
    {
        Vector2 keyboard = new Vector2(Input.GetAxisRaw("Horizontal"), Input.GetAxisRaw("Vertical"));
        if (keyboard.sqrMagnitude > 0.01f) moveInput = keyboard.normalized;
        else if (!Input.GetMouseButton(0) && Input.touchCount == 0) moveInput = Vector2.zero;

        if (Input.GetMouseButton(0) && !EventSystem.current.IsPointerOverGameObject())
            MoveToward(Camera.main.ScreenToWorldPoint(Input.mousePosition));
        if (Input.touchCount > 0)
        {
            Touch touch = Input.GetTouch(0);
            if (touch.phase == TouchPhase.Began || touch.phase == TouchPhase.Moved || touch.phase == TouchPhase.Stationary)
                MoveToward(Camera.main.ScreenToWorldPoint(touch.position));
        }

        position += moveInput * (3.6f * Time.deltaTime);
        position.x = Mathf.Clamp(position.x, -8.8f, 8.8f);
        position.y = Mathf.Clamp(position.y, -4.4f, 4.4f);
        player.position = new Vector3(position.x, position.y, 0);
        if (moveInput.x != 0) { facingRight = moveInput.x > 0; player.localScale = new Vector3(facingRight ? 1 : -1, 1, 1); }
        nearby = FindNearby();
        UpdateAction();
        if (running)
        {
            runTime -= Time.deltaTime;
            if (runTime <= 0) EndRun("O tempo acabou. Respire e tente novamente.");
            RefreshHud();
        }
    }

    private void MoveToward(Vector3 target)
    {
        Vector2 delta = (Vector2)target - position;
        if (delta.sqrMagnitude > 0.08f) moveInput = delta.normalized;
        else moveInput = Vector2.zero;
    }

    private void BuildCamera()
    {
        Camera camera = Camera.main;
        if (camera == null) camera = new GameObject("Main Camera").AddComponent<Camera>();
        camera.orthographic = true;
        camera.orthographicSize = 5.2f;
        camera.backgroundColor = grass;
        camera.transform.position = new Vector3(0, 0, -10);
        camera.clearFlags = CameraClearFlags.SolidColor;
    }

    private void BuildWorld()
    {
        if (grassSheet != null)
        {
            Sprite tile = Sprite.Create(grassSheet, new Rect(0, grassSheet.height - 32, 32, 32), new Vector2(0.5f, 0.5f), 32);
            tile.name = "Grama base";
            GameObject ground = PlaceSprite("Terreno de grama", tile, Vector2.zero, -10, Vector3.one);
            SpriteRenderer groundRenderer = ground.GetComponent<SpriteRenderer>();
            groundRenderer.drawMode = SpriteDrawMode.Tiled;
            groundRenderer.size = new Vector2(22, 14);
        }
        else MakeRect("Terreno", Vector2.zero, new Vector2(22, 14), grass, -10);
        for (int i = 0; i < 60; i++)
        {
            float x = Mathf.Sin(i * 77.1f) * 9.2f;
            float y = Mathf.Cos(i * 31.7f) * 5.1f;
            if (NearPath(x, y)) continue;
            MakeCircle("Vegetação", new Vector2(x, y), 0.08f + (i % 3) * 0.035f,
                i % 2 == 0 ? new Color32(61, 103, 76, 255) : new Color32(77, 119, 82, 255), -7);
        }
        MakePath("Trilha central", new Vector2(-8, -0.8f), new Vector2(8, -0.8f), 0.28f);
        MakePath("Trilha encontro", new Vector2(-4.8f, -0.8f), new Vector2(-5.6f, 2.0f), 0.25f);
        MakePath("Trilha santuário", new Vector2(4.2f, -0.8f), new Vector2(4.8f, 2.0f), 0.25f);
        MakePath("Trilha portal", new Vector2(6.4f, -0.8f), new Vector2(7.0f, -3.2f), 0.25f);
        MakePlace("Ponto de encontro", new Vector2(-5.6f, 2.4f), new Color32(84, 131, 144, 255), "◌", "ENCONTRO", "Arquétipos");
        MakePlace("Santuário", new Vector2(4.8f, 2.4f), new Color32(113, 111, 78, 255), "✦", "SANTUÁRIO", "Melhorias");
        MakePlace("Portal", new Vector2(7.0f, -3.5f), new Color32(228, 123, 57, 255), "✧", "PORTAL", "Próxima jornada");
        BuildTrees();
        BuildPlayer();
    }

    private void BuildTrees()
    {
        if (plantSheet == null) return;
        Sprite tree = Sprite.Create(plantSheet, new Rect(16, plantSheet.height - 158, 130, 150), new Vector2(0.5f, 0.15f), 40);
        tree.name = "Árvore do pacote";
        Vector2[] positions = {
            new Vector2(-9.2f, 4.4f), new Vector2(-7.5f, 3.6f), new Vector2(-2.0f, 4.6f),
            new Vector2(1.8f, 4.4f), new Vector2(8.7f, 4.4f), new Vector2(9.1f, 2.5f),
            new Vector2(-9.0f, -2.9f), new Vector2(-7.6f, -4.3f), new Vector2(-2.2f, -4.7f),
            new Vector2(2.2f, -4.8f), new Vector2(8.8f, -1.5f), new Vector2(9.2f, -4.3f)
        };
        for (int i = 0; i < positions.Length; i++)
        {
            GameObject treeObject = PlaceSprite("Árvore", tree, positions[i], -3, new Vector3(0.9f, 0.9f, 1));
            treeObject.name += " " + (i + 1);
        }
    }

    private bool NearPath(float x, float y)
    {
        return Mathf.Abs(y + 0.8f) < 0.48f ||
            (x < -4.3f && Mathf.Abs(x + 5.2f - (y + 0.8f) * -0.28f) < 0.42f) ||
            (x > 3.9f && x < 5.6f && Mathf.Abs(x - 4.2f - (y + 0.8f) * 0.22f) < 0.42f) ||
            (x > 5.7f && Mathf.Abs(y + 0.8f - (x - 6.4f) * -1.0f) < 0.42f);
    }

    private void BuildPlayer()
    {
        player = new GameObject("Neri").transform;
        player.position = position;
        MakeCircle("Sombra", Vector2.zero, 0.36f, new Color(0, 0, 0, 0.23f), 0, player);
        MakeRect("Mochila", new Vector2(-0.19f, -0.02f), new Vector2(0.24f, 0.34f), new Color32(181, 101, 64, 255), 1, player);
        MakeRect("Corpo", new Vector2(0, -0.09f), new Vector2(0.43f, 0.42f), new Color32(78, 131, 162, 255), 2, player);
        face = MakeCircle("Rosto", new Vector2(0, 0.28f), 0.22f, new Color32(230, 166, 109, 255), 3, player).transform;
        MakeRect("Cabelo", new Vector2(0, 0.43f), new Vector2(0.42f, 0.15f), new Color32(57, 39, 53, 255), 4, player);
        MakeCircle("Olho esquerdo", new Vector2(-0.07f, 0.29f), 0.025f, ink, 5, player);
        MakeCircle("Olho direito", new Vector2(0.07f, 0.29f), 0.025f, ink, 5, player);
    }

    private void BuildHud()
    {
        if (FindObjectOfType<EventSystem>() == null) new GameObject("EventSystem", typeof(EventSystem), typeof(StandaloneInputModule));
        GameObject canvasObject = new GameObject("HUD", typeof(Canvas), typeof(CanvasScaler), typeof(GraphicRaycaster));
        Canvas canvas = canvasObject.GetComponent<Canvas>();
        canvas.renderMode = RenderMode.ScreenSpaceOverlay;
        CanvasScaler scaler = canvasObject.GetComponent<CanvasScaler>();
        scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
        scaler.referenceResolution = new Vector2(1280, 720);
        scaler.matchWidthOrHeight = 0.5f;
        Panel(canvas.transform, "Barra superior", new Vector2(0, 1), new Vector2(1, 1), new Vector2(0, -54), new Vector2(0, 108), ink);
        stats = Label(canvas.transform, "Status", "VIDA 100%     ESTRESSE 18%     FOCO 2     INSIGHTS 0", 22, TextAnchor.MiddleLeft);
        Anchor(stats.rectTransform, new Vector2(0.04f, 0.91f), new Vector2(0.72f, 0.99f), Vector2.zero, Vector2.zero);
        Label(canvas.transform, "Nome do jogo", "BURNOUTINHO  ·  A JORNADA DE NERI", 12, TextAnchor.MiddleLeft);
        Text title = canvas.transform.Find("Nome do jogo").GetComponent<Text>();
        Anchor(title.rectTransform, new Vector2(0.04f, 0.86f), new Vector2(0.5f, 0.91f), Vector2.zero, Vector2.zero);
        notice = Label(canvas.transform, "Aviso", "Explore a Zona Calma. Use WASD, setas ou toque para caminhar.", 16, TextAnchor.MiddleCenter);
        Anchor(notice.rectTransform, new Vector2(0.18f, 0.13f), new Vector2(0.82f, 0.2f), Vector2.zero, Vector2.zero);
        actionButton = MakeButton(canvas.transform, "Interagir", "Vá até um lugar e interaja", Action, 22);
        Anchor(actionButton.GetComponent<RectTransform>(), new Vector2(0.34f, 0.025f), new Vector2(0.66f, 0.12f), Vector2.zero, Vector2.zero);
        prompt = actionButton.GetComponentInChildren<Text>();
    }

    private string FindNearby()
    {
        if (Vector2.Distance(position, new Vector2(-5.6f, 2.4f)) < 1.2f) return "encontro";
        if (Vector2.Distance(position, new Vector2(4.8f, 2.4f)) < 1.2f) return "santuario";
        if (Vector2.Distance(position, new Vector2(7f, -3.5f)) < 1.25f) return "portal";
        return "";
    }

    private void UpdateAction()
    {
        actionButton.gameObject.SetActive(nearby != "" || running);
        if (running)
        {
            prompt.text = "RESOLVER PUZZLE  " + runPuzzles + "/3";
            return;
        }
        if (nearby == "encontro") prompt.text = "CONVERSAR COM ARQUÉTIPOS";
        else if (nearby == "santuario") prompt.text = "ABRIR MELHORIAS";
        else if (nearby == "portal") prompt.text = "ENTRAR NO PORTAL";
    }

    private void Action()
    {
        if (running)
        {
            runPuzzles++;
            insights += 6;
            if (runPuzzles >= 3)
            {
                running = false;
                stress = Mathf.Clamp(stress - 8, 0, 100);
                notice.text = "Puzzles resolvidos. Você encontrou espaço para respirar.";
            }
            RefreshHud();
            return;
        }
        if (nearby == "encontro")
        {
            if (life <= 0) life = 20;
            stress = Mathf.Clamp(stress - 8, 0, 100);
            notice.text = "O Cobrador: você pode escolher o próximo passo, sem carregar tudo agora.";
        }
        else if (nearby == "santuario")
        {
            if (insights >= 12) { insights -= 12; focus++; notice.text = "Foco aumentado. A melhoria acompanha você."; }
            else notice.text = "O santuário precisa de 12 insights para aumentar seu foco.";
        }
        else if (nearby == "portal")
        {
            if (life <= 0) { notice.text = "Converse no ponto de encontro para se recompor antes da próxima run."; return; }
            running = true; runTime = 75; runPuzzles = 0;
            notice.text = "O cenário muda. Resolva três puzzles antes do tempo acabar.";
        }
        RefreshHud();
    }

    private void EndRun(string message)
    {
        running = false;
        life = Mathf.Max(0, life - 10);
        stress = Mathf.Clamp(stress + 12, 0, 100);
        notice.text = message;
        RefreshHud();
    }

    private void RefreshHud()
    {
        if (stats != null)
            stats.text = "VIDA " + life + "%     ESTRESSE " + stress + "%     FOCO " + focus + "     INSIGHTS " + insights + (running ? "     TEMPO " + Mathf.CeilToInt(runTime) : "");
    }

    private void MakePlace(string name, Vector2 at, Color color, string symbol, string title, string subtitle)
    {
        MakeCircle(name + " clareira", at, 0.75f, new Color(color.r, color.g, color.b, 0.35f), -2);
        MakeCircle(name + " marco", at, 0.38f, color, -1);
        MakeLabel(name + " símbolo", symbol, at + Vector2.up * 0.02f, 34, gold);
        MakeLabel(name + " nome", title + "\n" + subtitle, at + Vector2.down * 0.9f, 13, Color.white);
    }

    private GameObject MakePath(string name, Vector2 from, Vector2 to, float width)
    {
        GameObject path = new GameObject(name);
        LineRenderer line = path.AddComponent<LineRenderer>();
        line.material = new Material(Shader.Find("Sprites/Default"));
        line.positionCount = 3;
        Vector2 mid = Vector2.Lerp(from, to, 0.5f) + new Vector2(0.2f, 0.1f);
        line.SetPosition(0, from); line.SetPosition(1, mid); line.SetPosition(2, to);
        line.startWidth = width; line.endWidth = width;
        line.numCapVertices = 8; line.numCornerVertices = 8;
        line.startColor = sand; line.endColor = sand;
        line.sortingOrder = -5;
        return path;
    }

    private GameObject MakeRect(string name, Vector2 at, Vector2 size, Color color, int order, Transform parent = null)
    {
        GameObject item = new GameObject(name);
        if (parent != null) item.transform.SetParent(parent, false);
        item.transform.localPosition = at;
        item.transform.localScale = new Vector3(size.x, size.y, 1);
        SpriteRenderer renderer = item.AddComponent<SpriteRenderer>();
        renderer.sprite = Sprite.Create(Texture2D.whiteTexture, new Rect(0, 0, 1, 1), new Vector2(0.5f, 0.5f), 1);
        renderer.color = color; renderer.sortingOrder = order;
        return item;
    }

    private GameObject PlaceSprite(string name, Sprite sprite, Vector2 at, int order, Vector3 scale)
    {
        GameObject item = new GameObject(name);
        item.transform.position = new Vector3(at.x, at.y, 0);
        item.transform.localScale = scale;
        SpriteRenderer renderer = item.AddComponent<SpriteRenderer>();
        renderer.sprite = sprite;
        renderer.sortingOrder = order;
        return item;
    }

    private GameObject MakeCircle(string name, Vector2 at, float radius, Color color, int order, Transform parent = null)
    {
        GameObject item = new GameObject(name);
        if (parent != null) item.transform.SetParent(parent, false);
        item.transform.localPosition = at;
        item.transform.localScale = Vector3.one * radius * 2;
        SpriteRenderer renderer = item.AddComponent<SpriteRenderer>();
        renderer.sprite = CircleSprite();
        renderer.color = color; renderer.sortingOrder = order;
        return item;
    }

    private static Sprite circleSprite;
    private static Sprite CircleSprite()
    {
        if (circleSprite != null) return circleSprite;
        Texture2D texture = new Texture2D(32, 32, TextureFormat.RGBA32, false);
        texture.filterMode = FilterMode.Point;
        for (int y = 0; y < 32; y++)
            for (int x = 0; x < 32; x++)
            {
                float distance = Vector2.Distance(new Vector2(x, y), new Vector2(15.5f, 15.5f));
                texture.SetPixel(x, y, distance < 15 ? Color.white : Color.clear);
            }
        texture.Apply();
        circleSprite = Sprite.Create(texture, new Rect(0, 0, 32, 32), new Vector2(0.5f, 0.5f), 32);
        circleSprite.name = "Procedural circle";
        return circleSprite;
    }

    private void MakeLabel(string name, string value, Vector2 at, int size, Color color)
    {
        GameObject item = new GameObject(name);
        item.transform.position = at;
        TextMesh text = item.AddComponent<TextMesh>();
        text.text = value; text.fontSize = size; text.characterSize = 0.07f;
        text.anchor = TextAnchor.MiddleCenter; text.alignment = TextAlignment.Center; text.color = color;
        item.GetComponent<MeshRenderer>().sortingOrder = 8;
    }

    private Text Label(Transform parent, string name, string value, int size, TextAnchor alignment)
    {
        GameObject item = new GameObject(name, typeof(RectTransform), typeof(Text));
        item.transform.SetParent(parent, false);
        Text text = item.GetComponent<Text>();
        text.text = value; text.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
        text.fontSize = size; text.color = Color.white; text.alignment = alignment;
        text.horizontalOverflow = HorizontalWrapMode.Wrap; text.verticalOverflow = VerticalWrapMode.Overflow;
        return text;
    }

    private void Panel(Transform parent, string name, Vector2 anchorMin, Vector2 anchorMax, Vector2 anchoredPosition, Vector2 sizeDelta, Color color)
    {
        GameObject item = new GameObject(name, typeof(RectTransform), typeof(Image));
        item.transform.SetParent(parent, false);
        RectTransform rect = item.GetComponent<RectTransform>();
        rect.anchorMin = anchorMin; rect.anchorMax = anchorMax; rect.anchoredPosition = anchoredPosition; rect.sizeDelta = sizeDelta;
        item.GetComponent<Image>().color = color;
    }

    private Button MakeButton(Transform parent, string name, string label, UnityEngine.Events.UnityAction action, int size)
    {
        GameObject item = new GameObject(name, typeof(RectTransform), typeof(Image), typeof(Button));
        item.transform.SetParent(parent, false);
        item.GetComponent<Image>().color = new Color32(48, 54, 78, 245);
        Button button = item.GetComponent<Button>(); button.onClick.AddListener(action);
        Text text = Label(item.transform, "Label", label, size, TextAnchor.MiddleCenter);
        Anchor(text.rectTransform, Vector2.zero, Vector2.one, new Vector2(8, 5), new Vector2(-8, -5));
        return button;
    }

    private void Anchor(RectTransform rect, Vector2 min, Vector2 max, Vector2 offsetMin, Vector2 offsetMax)
    {
        rect.anchorMin = min; rect.anchorMax = max; rect.offsetMin = offsetMin; rect.offsetMax = offsetMax;
    }
}
