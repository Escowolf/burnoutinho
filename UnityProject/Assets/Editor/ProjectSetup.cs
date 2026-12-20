using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEditor.Build.Reporting;
using System;

[InitializeOnLoad]
public static class ProjectSetup
{
    private const string ScenePath = "Assets/Scenes/Burnoutinho.unity";
    private static bool importConfigured;

    static ProjectSetup()
    {
        EditorApplication.delayCall += EnsureStartingScene;
    }

    [MenuItem("Burnoutinho/Create Starting Scene")]
    public static void EnsureStartingScene()
    {
        if (EditorApplication.isCompiling || EditorApplication.isUpdating)
        {
            EditorApplication.delayCall += EnsureStartingScene;
            return;
        }
        if (!importConfigured)
        {
            importConfigured = true;
            ConfigurePixelArtImport();
        }
        Directory.CreateDirectory("Assets/Scenes");
        if (!File.Exists(ScenePath))
        {
            Scene scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            GameObject game = new GameObject("Burnoutinho Game");
            WireArt(game.AddComponent<BurnoutinhoGame>());
            EditorSceneManager.SaveScene(scene, ScenePath);
        }
        else
        {
            Scene scene = EditorSceneManager.OpenScene(ScenePath, OpenSceneMode.Single);
            BurnoutinhoGame controller = UnityEngine.Object.FindAnyObjectByType<BurnoutinhoGame>();
            if (controller != null)
            {
                WireArt(controller);
                EditorSceneManager.MarkSceneDirty(scene);
                EditorSceneManager.SaveScene(scene);
            }
        }
        EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
        if (SceneManager.GetActiveScene().path != ScenePath)
            EditorSceneManager.OpenScene(ScenePath, OpenSceneMode.Single);
    }

    private static void WireArt(BurnoutinhoGame controller)
    {
        controller.grassSheet = AssetDatabase.LoadAssetAtPath<Texture2D>("Assets/Art/PixelArtTopDown/Texture/TX Tileset Grass.png");
        controller.plantSheet = AssetDatabase.LoadAssetAtPath<Texture2D>("Assets/Art/PixelArtTopDown/Texture/TX Plant.png");
    }

    public static void BuildFromCommandLine()
    {
        EnsureStartingScene();
        string output = "Build/Burnoutinho";
        string[] args = Environment.GetCommandLineArgs();
        for (int i = 0; i < args.Length - 1; i++)
            if (args[i] == "-buildOutput") output = args[i + 1];

        string[] scenes = Array.ConvertAll(EditorBuildSettings.scenes, scene => scene.path);
        BuildPlayerOptions options = new BuildPlayerOptions
        {
            scenes = scenes,
            locationPathName = output,
            target = EditorUserBuildSettings.activeBuildTarget,
            options = BuildOptions.None
        };
        BuildReport report = BuildPipeline.BuildPlayer(options);
        if (report.summary.result != BuildResult.Succeeded)
            throw new Exception("Unity player build failed: " + report.summary.result + "; " + report.summary.totalErrors + " errors.");
        Debug.Log("Burnoutinho build complete: " + report.summary.outputPath);
    }

    [MenuItem("Burnoutinho/Configure Pixel Art Import")]
    public static void ConfigurePixelArtImport()
    {
        string[] paths = AssetDatabase.FindAssets("t:Texture2D", new[] { "Assets/Art/PixelArtTopDown" });
        foreach (string guid in paths)
        {
            string path = AssetDatabase.GUIDToAssetPath(guid);
            TextureImporter importer = AssetImporter.GetAtPath(path) as TextureImporter;
            if (importer == null) continue;
            bool needsReadAccess = path.EndsWith("TX Tileset Grass.png") || path.EndsWith("TX Plant.png");
            bool changed = importer.textureType != TextureImporterType.Default ||
                           importer.textureCompression != TextureImporterCompression.Uncompressed ||
                           importer.filterMode != FilterMode.Point || importer.mipmapEnabled ||
                           importer.isReadable != needsReadAccess || !importer.alphaIsTransparency ||
                           importer.maxTextureSize > 512 ||
                           importer.wrapMode != TextureWrapMode.Clamp;
            if (!changed) continue;
            importer.textureType = TextureImporterType.Default;
            importer.textureCompression = TextureImporterCompression.Uncompressed;
            importer.filterMode = FilterMode.Point;
            importer.mipmapEnabled = false;
            importer.isReadable = needsReadAccess;
            importer.alphaIsTransparency = true;
            importer.maxTextureSize = 512;
            importer.wrapMode = TextureWrapMode.Clamp;
            importer.SaveAndReimport();
        }
    }
}
